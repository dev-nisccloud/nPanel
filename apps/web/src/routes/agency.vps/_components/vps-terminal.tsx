"use client";

import * as React from "react";
import {
  Terminal as TerminalIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Monitor,
  Key,
  LogOut,
  AlertTriangle,
  Power,
} from "lucide-react";
import { toast } from "sonner";
import { Terminal } from "xterm";
import { FitAddon } from "@xterm/addon-fit";
import "xterm/css/xterm.css";

import { env } from "@npanel/env/web";
import { trpc } from "@/utils/trpc";
import { useHivelocityTeamTrpcInput } from "./team-hivelocity-access-context";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface VpsTerminalProps {
  deviceData: any;
}

type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "auth_failed"
  | "host_key_unknown"
  | "host_key_mismatch";

type HostKeyPrompt = { fingerprint: string; keyType: string; expected?: string };

function resolvePowerStatus(raw: unknown): string {
  if (raw == null) return "UNKNOWN";
  if (typeof raw === "object" && raw !== null && "status" in raw) {
    return String((raw as { status: unknown }).status).toUpperCase();
  }
  return String(raw).toUpperCase();
}

export function VpsTerminal({ deviceData }: VpsTerminalProps) {
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [connState, setConnState] = React.useState<ConnectionState>("disconnected");
  const [password, setPassword] = React.useState("");
  const [hostKey, setHostKey] = React.useState<HostKeyPrompt | null>(null);
  const lastPasswordRef = React.useRef<string | undefined>(undefined);
  
  const containerRef = React.useRef<HTMLDivElement>(null);
  const terminalRef = React.useRef<HTMLDivElement>(null);
  const termInstance = React.useRef<Terminal | null>(null);
  const fitAddonRef = React.useRef<FitAddon | null>(null);
  const wsRef = React.useRef<WebSocket | null>(null);
  const resizeObserverRef = React.useRef<ResizeObserver | null>(null);

  const toggleFullscreen = async () => {
    try {
      if (!isFullscreen) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else {
          setIsFullscreen(true); // fallback
        }
      } else {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else {
          setIsFullscreen(false); // fallback
        }
      }
    } catch (err) {
      console.error("Fullscreen toggle failed:", err);
      setIsFullscreen(!isFullscreen);
    }
  };

  // Sync state if user presses Esc to exit fullscreen natively
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const teamTrpc = useHivelocityTeamTrpcInput();
  const utils = trpc.useUtils();
  const deviceId = deviceData.deviceId || deviceData.id;

  const powerStatusQuery = trpc.vps.getDevicePowerStatus.useQuery(
    { deviceId, ...teamTrpc },
    {
      initialData: { success: true, data: { powerStatus: deviceData.powerStatus, pendingAction: null } },
      staleTime: 10_000,
    },
  );

  const cachedPowerStatus = resolvePowerStatus(
    (powerStatusQuery.data?.data as { powerStatus?: unknown })?.powerStatus ?? deviceData.powerStatus,
  );
  const cachedPendingAction = (powerStatusQuery.data?.data as { pendingAction?: unknown })?.pendingAction;
  const isInstanceOff = cachedPowerStatus !== "ON";
  const isPowerTransitioning = Boolean(cachedPendingAction);

  const { mutateAsync: getWsTicket } = trpc.vps.getWsTicket.useMutation();
  const resetHostKey = trpc.vps.resetSshHostKey.useMutation();

  const ensurePoweredOn = React.useCallback(async (): Promise<boolean> => {
    try {
      const res = await utils.vps.getDevicePowerStatus.fetch({ deviceId, ...teamTrpc });
      const data = res?.data as { powerStatus?: unknown; pendingAction?: unknown; status?: unknown } | undefined;
      const pendingAction = data?.pendingAction;
      const powerStatus = resolvePowerStatus(data?.powerStatus ?? data?.status ?? deviceData.powerStatus);

      if (pendingAction) {
        toast.warning("Power action in progress. Wait for the instance to finish starting before connecting.");
        return false;
      }

      if (powerStatus !== "ON") {
        toast.error("Instance is powered off. Start it from the Overview tab before using SSH.");
        return false;
      }

      return true;
    } catch {
      toast.error("Could not verify instance power status. Please try again.");
      return false;
    }
  }, [deviceData.powerStatus, deviceId, teamTrpc, utils.vps.getDevicePowerStatus]);

  const connect = async (usePassword?: string, acceptHostKey?: string) => {
    if (connState === "connected" || connState === "connecting") return;
    lastPasswordRef.current = usePassword;

    const poweredOn = await ensurePoweredOn();
    if (!poweredOn) return;

    setConnState("connecting");

    const numericDeviceId = Number(deviceId);
    if (!Number.isInteger(numericDeviceId) || numericDeviceId <= 0) {
      toast.error("This server cannot be opened.");
      setConnState("disconnected");
      return;
    }

    // Fetch auth ticket first. The server binds it to this device.
    let ticket = "";
    try {
      const res = await getWsTicket({ deviceId: numericDeviceId, ...teamTrpc });
      ticket = res.ticket;
    } catch (err) {
      console.error("Failed to get WS ticket:", err);
      toast.error("Authentication failed. Please check your login session.");
      setConnState("disconnected");
      return;
    }

    // Build WS URL
    let wsUrl = "";
    if (import.meta.env.DEV) {
      wsUrl = window.location.origin.replace(/^http/, "ws") + '/api/ws/vps-ssh';
    } else {
      wsUrl = env.VITE_SERVER_URL.replace(/^http/, "ws");
      if (!wsUrl.endsWith('/')) wsUrl += '/';
      wsUrl += 'api/ws/vps-ssh';
    }

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      // Send initial auth and params
      ws.send(
        JSON.stringify({
          type: "init",
          deviceId: numericDeviceId,
          password: usePassword || undefined,
          acceptHostKey,
          ticket: ticket
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "connected") {
          setConnState("connected");
          initTerminal();
        } else if (msg.type === "host_key_unknown") {
          setHostKey({ fingerprint: String(msg.fingerprint ?? ""), keyType: String(msg.keyType ?? "") });
          setConnState("host_key_unknown");
        } else if (msg.type === "data" && termInstance.current) {
          termInstance.current.write(msg.data);
        } else if (msg.type === "error") {
          if (msg.code === "HOST_KEY_MISMATCH") {
            setHostKey({
              fingerprint: String(msg.fingerprint ?? ""),
              keyType: String(msg.keyType ?? ""),
              expected: String(msg.expected ?? ""),
            });
            setConnState("host_key_mismatch");
          } else if (msg.code === "AUTH_FAILED" || msg.code === "NO_INITIAL_CREDENTIALS") {
            setConnState("auth_failed");
            toast.error(msg.message);
          } else {
            setConnState("disconnected");
            toast.error(msg.message || "Connection error");
          }
        }
      } catch (err) {
        console.error("WS message parse error", err);
      }
    };

    ws.onerror = (e) => {
      console.error("WS Error", e);
      // Wait for onclose to handle state
    };

    ws.onclose = () => {
      if (wsRef.current === ws) {
        wsRef.current = null;
        setConnState((prev) =>
          prev === "auth_failed" || prev === "host_key_unknown" || prev === "host_key_mismatch"
            ? prev
            : "disconnected",
        );
        cleanupTerminal();
      }
    };
  };

  const disconnect = async () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnState("disconnected");
    cleanupTerminal();

    // Auto-exit fullscreen if we terminate the session
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (err) {
        console.error("Failed to exit fullscreen on disconnect", err);
      }
    }
  };

  const initTerminal = () => {
    if (!terminalRef.current) return;
    cleanupTerminal();

    const term = new Terminal({
      cursorBlink: true,
      fontFamily: '"DM Sans Variable", "DM Sans", ui-sans-serif, system-ui, sans-serif',
      fontSize: 14,
      theme: {
        background: "#000000",
        foreground: "#ffffff",
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    term.open(terminalRef.current);
    fitAddon.fit();

    term.onData((data) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "data", data }));
      }
    });

    term.onResize((size) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "resize", cols: size.cols, rows: size.rows }));
      }
    });

    termInstance.current = term;
    fitAddonRef.current = fitAddon;

    // Observe container size changes
    const observer = new ResizeObserver(() => {
      try {
        fitAddon.fit();
      } catch (e) {
        // Ignore errors during layout recalculation
      }
    });
    observer.observe(terminalRef.current);
    resizeObserverRef.current = observer;
  };

  const cleanupTerminal = () => {
    if (resizeObserverRef.current) {
      resizeObserverRef.current.disconnect();
      resizeObserverRef.current = null;
    }
    if (termInstance.current) {
      termInstance.current.dispose();
      termInstance.current = null;
    }
    if (fitAddonRef.current) {
      fitAddonRef.current = null;
    }
    if (terminalRef.current) {
      terminalRef.current.innerHTML = '';
    }
  };

  React.useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  // Effect to re-fit terminal when fullscreen toggles
  React.useEffect(() => {
    if (connState === "connected" && fitAddonRef.current) {
      // Slight delay to allow DOM to layout after CSS class change
      setTimeout(() => fitAddonRef.current?.fit(), 50);
    }
  }, [isFullscreen, connState]);


  return (
    <div 
      ref={containerRef}
      className={`space-y-6 ${isFullscreen ? "fixed inset-0 z-[9999] bg-background p-4 flex flex-col w-full h-full" : ""}`}
    >
      {connState === "disconnected" && (
        <Card className="border-dashed border-2 flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
            <Monitor className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold mb-2">Native SSH Console</CardTitle>
          <p className="text-muted-foreground max-w-md mb-6">
            Access your VPS directly via nPanel's native secure SSH terminal.
          </p>

          {(isInstanceOff || isPowerTransitioning) && (
            <Alert className="mb-6 max-w-md border-amber-300/80 bg-amber-50 text-left dark:border-amber-800/80 dark:bg-amber-950/40">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
              <AlertTitle className="text-xs font-bold uppercase text-amber-900 dark:text-amber-300">
                {isPowerTransitioning ? "Instance is starting or stopping" : "Instance is powered off"}
              </AlertTitle>
              <AlertDescription className="text-[11px] leading-snug text-amber-900/90 dark:text-amber-200/90">
                {isPowerTransitioning
                  ? "A power action is still in progress. SSH will be available once the instance is fully running."
                  : "Power on this VPS from the Overview tab before launching the SSH console."}
              </AlertDescription>
            </Alert>
          )}

          <Button
            size="lg"
            className="gap-2 px-8"
            onClick={() => connect()}
          >
            {isInstanceOff || isPowerTransitioning ? (
              <Power className="h-4 w-4" />
            ) : (
              <TerminalIcon className="h-4 w-4" />
            )}
            Launch Secure Console
          </Button>

          {isFullscreen && (
            <Button
              variant="outline"
              className="mt-4 gap-2"
              onClick={toggleFullscreen}
            >
              <Minimize2 className="h-4 w-4" />
              Exit Full Screen
            </Button>
          )}

          <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-green-500" />
              End-to-End Encryption
            </div>
          </div>
        </Card>
      )}

      {connState === "auth_failed" && (
        <Card className="border-dashed border-2 flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-orange-500/10 flex items-center justify-center mb-6 text-orange-500">
            <Key className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold mb-2">Authentication Required</CardTitle>
          <p className="text-muted-foreground max-w-md mb-8">
            The initial server password is no longer valid or could not be found. 
            Please enter the current SSH password for <strong>root</strong> to connect.
          </p>
          <div className="flex flex-col gap-4 w-full max-w-sm">
            <Input 
              type="password" 
              placeholder="Root Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && password) connect(password);
              }}
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConnState("disconnected")}>
                Cancel
              </Button>
              <Button 
                className="flex-1 gap-2" 
                onClick={() => connect(password)}
                disabled={!password}
              >
                <TerminalIcon className="h-4 w-4" />
                Connect
              </Button>
            </div>
          </div>
        </Card>
      )}

      {connState === "host_key_unknown" && hostKey && (
        <Card className="border-dashed border-2 flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold mb-2">Confirm this server's identity</CardTitle>
          <p className="text-muted-foreground max-w-md mb-4">
            This is the first secure console connection to this server. Check that the fingerprint below
            matches the server before you trust it. On the server, run{" "}
            <code className="text-xs">ssh-keygen -lf /etc/ssh/ssh_host_{hostKey.keyType.replace(/^ssh-/, "").replace(/^ecdsa-sha2-nistp\d+$/, "ecdsa")}_key.pub</code>.
          </p>
          <div className="mb-6 max-w-md w-full rounded-md border bg-muted px-3 py-2 text-left">
            <div className="text-[11px] uppercase text-muted-foreground">{hostKey.keyType}</div>
            <code className="break-all text-xs">{hostKey.fingerprint}</code>
          </div>
          <div className="flex gap-2 w-full max-w-sm">
            <Button variant="outline" className="flex-1" onClick={() => setConnState("disconnected")}>
              Cancel
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={() => {
                setConnState("disconnected");
                void connect(lastPasswordRef.current, hostKey.fingerprint);
              }}
            >
              <ShieldCheck className="h-4 w-4" />
              Trust and connect
            </Button>
          </div>
        </Card>
      )}

      {connState === "host_key_mismatch" && hostKey && (
        <Card className="border-2 border-destructive/60 flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6 text-destructive">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl font-bold mb-2">Server identity changed</CardTitle>
          <p className="text-muted-foreground max-w-md mb-4">
            The server presented a different SSH host key from the one trusted earlier. No password was sent.
            This is expected only after the server was reinstalled. Otherwise, someone may be intercepting the
            connection: do not continue, and contact support.
          </p>
          <div className="mb-6 max-w-md w-full space-y-2 rounded-md border bg-muted px-3 py-2 text-left">
            <div>
              <div className="text-[11px] uppercase text-muted-foreground">Trusted</div>
              <code className="break-all text-xs">{hostKey.expected}</code>
            </div>
            <div>
              <div className="text-[11px] uppercase text-muted-foreground">Presented ({hostKey.keyType})</div>
              <code className="break-all text-xs">{hostKey.fingerprint}</code>
            </div>
          </div>
          <div className="flex gap-2 w-full max-w-sm">
            <Button variant="outline" className="flex-1" onClick={() => setConnState("disconnected")}>
              Close
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              disabled={resetHostKey.isPending}
              onClick={async () => {
                try {
                  await resetHostKey.mutateAsync({ deviceId: Number(deviceId), ...teamTrpc });
                  toast.success("Trusted key removed. Confirm the new fingerprint on the next connection.");
                  setConnState("disconnected");
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Could not reset the trusted key");
                }
              }}
            >
              I reinstalled this server
            </Button>
          </div>
        </Card>
      )}

      {(connState === "connected" || connState === "connecting") && (
        <Card className={`overflow-hidden border-2 border-zinc-800 bg-[#09090b] flex flex-col ${isFullscreen ? "flex-1 h-full border-0 rounded-none" : ""}`}>
          <CardHeader className="border-b border-zinc-800 bg-zinc-900/50 py-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TerminalIcon className="h-5 w-5 text-zinc-400" />
                <div>
                  <CardTitle className="text-sm font-bold text-zinc-100">
                    {isFullscreen ? `SSH Console - ${deviceData.primaryIp}` : "Native SSH Session"}
                  </CardTitle>
                  {!isFullscreen && (
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] h-4 border-zinc-700 text-zinc-400">
                        {deviceData.primaryIp}
                      </Badge>
                      <div className="flex items-center gap-1.5">
                        <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${connState === 'connected' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                        <span className="text-[10px] text-zinc-500 uppercase font-semibold">
                          {connState === 'connected' ? 'Live Session' : 'Connecting...'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  onClick={toggleFullscreen}
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-zinc-800"
                  onClick={disconnect}
                  title="Terminate Session"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className={`p-0 bg-black relative ${isFullscreen ? "flex-1 overflow-hidden" : "h-[600px] overflow-hidden"}`}>
            {connState === "connecting" && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
                <RefreshCw className="h-8 w-8 text-primary animate-spin mb-4" />
                <p className="text-zinc-400 text-sm animate-pulse">Establishing SSH connection...</p>
              </div>
            )}
            <div ref={terminalRef} className="w-full h-full p-2" />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
