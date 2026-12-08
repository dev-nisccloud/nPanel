import { Context } from "hono";
import { Client } from "ssh2";
import { TRPCError } from "@trpc/server";
import { hivelocityRequest } from "@npanel/api/lib/hivelocity-client";
import { getRedisClient } from "@npanel/api/lib/redis";
import {
	assertVpsSshAccess,
	parseVpsSshTicket,
	resolveVpsSshHost,
	vpsSshPowerBlockReason,
	type VpsSshTicketClaims,
} from "@npanel/api/lib/vps-ssh-session";
import {
	decideHostKey,
	getPinnedHostKey,
	pinHostKey,
	sshHostKeyFingerprint,
	sshHostKeyType,
} from "@npanel/api/lib/vps-ssh-host-key";
import type { WSEvents } from "hono/ws";

const MAX_SHELLS_PER_USER = 3;
const IDLE_MS = 30 * 60 * 1000;
const shellsByUser = new Map<string, number>();

function reserveShell(userId: string): boolean {
	const open = shellsByUser.get(userId) ?? 0;
	if (open >= MAX_SHELLS_PER_USER) return false;
	shellsByUser.set(userId, open + 1);
	return true;
}

function releaseShell(userId: string) {
	const open = shellsByUser.get(userId) ?? 0;
	if (open <= 1) shellsByUser.delete(userId);
	else shellsByUser.set(userId, open - 1);
}

async function readTicket(ticket: unknown): Promise<VpsSshTicketClaims | null> {
	if (typeof ticket !== "string" || ticket.length === 0) return null;
	const redis = getRedisClient();
	if (!redis) return null;
	let raw: unknown = null;
	for (let attempt = 0; attempt < 6; attempt++) {
		raw = await redis.get(`ws-ticket:${ticket}`);
		if (raw) break;
		await new Promise((resolve) => setTimeout(resolve, 150));
	}
	if (!raw) return null;
	await redis.del(`ws-ticket:${ticket}`);
	return parseVpsSshTicket(raw);
}

export function handleVpsSshUpgrade(_c: Context): WSEvents {
	let initStarted = false;
	let sshClient: Client | null = null;
	let sshStream: { write: (data: string) => void; setWindow: (rows: number, cols: number, height: number, width: number) => void; end: () => void } | null = null;
	let shellUserId: string | null = null;
	let idleTimer: ReturnType<typeof setTimeout> | null = null;

	const closeWithError = (ws: { send: (data: string) => void; close: () => void }, code: string, message: string) => {
		ws.send(JSON.stringify({ type: "error", code, message }));
		setTimeout(() => {
			try { ws.close(); } catch { /* already closed */ }
		}, 200);
	};

	const armIdle = (ws: { close: () => void }) => {
		if (idleTimer) clearTimeout(idleTimer);
		idleTimer = setTimeout(() => {
			try { ws.close(); } catch { /* already closed */ }
		}, IDLE_MS);
	};

	const release = () => {
		if (idleTimer) {
			clearTimeout(idleTimer);
			idleTimer = null;
		}
		if (shellUserId) {
			releaseShell(shellUserId);
			shellUserId = null;
		}
		if (sshStream) {
			try { sshStream.end(); } catch { /* already closed */ }
			sshStream = null;
		}
		if (sshClient) {
			sshClient.end();
			sshClient = null;
		}
	};

	return {
		onMessage: async (event, ws) => {
			try {
				const data = typeof event.data === "string" ? event.data : new TextDecoder().decode(event.data as ArrayBuffer);
				const payload = JSON.parse(data) as {
					type?: string;
					ticket?: unknown;
					deviceId?: unknown;
					password?: unknown;
					acceptHostKey?: unknown;
					data?: unknown;
					rows?: unknown;
					cols?: unknown;
				};

				if (payload.type === "init") {
					if (initStarted || sshClient) return;
					initStarted = true;

					const claims = await readTicket(payload.ticket);
					if (!claims) {
						closeWithError(ws, "UNAUTHORIZED", "Unauthorized");
						return;
					}
					if (payload.deviceId != null && Number(payload.deviceId) !== claims.deviceId) {
						closeWithError(ws, "FORBIDDEN", "You do not have access to this server");
						return;
					}

					try {
						await assertVpsSshAccess(claims);
					} catch (error) {
						const message = error instanceof TRPCError ? error.message : "You do not have access to this server";
						closeWithError(ws, "FORBIDDEN", message);
						return;
					}

					if (!reserveShell(claims.userId)) {
						closeWithError(ws, "TOO_MANY_SESSIONS", "Too many SSH sessions. Close one and try again.");
						return;
					}
					shellUserId = claims.userId;
					const failShell = (code: string, message: string) => {
						release();
						closeWithError(ws, code, message);
					};

					let hostIp: string | null = null;
					try {
						const powerBlock = await vpsSshPowerBlockReason(claims.deviceId);
						if (powerBlock) {
							failShell("POWERED_OFF", powerBlock);
							return;
						}
						hostIp = await resolveVpsSshHost(claims.deviceId);
					} catch (error) {
						console.error("Failed to resolve VPS SSH target:", error);
						failShell("CONNECTION_ERROR", "Failed to reach this server");
						return;
					}
					if (!hostIp) {
						failShell("INVALID_INPUT", "Could not determine host IP");
						return;
					}

					let sshPassword = typeof payload.password === "string" && payload.password.length > 0
						? payload.password
						: "";
					if (!sshPassword) {
						try {
							const credsRes = await hivelocityRequest<{ password?: string }>(
								`/device/${claims.deviceId}/initial-password`,
								{ requireApiKey: true },
							);
							if (!credsRes?.password) {
								failShell("NO_INITIAL_CREDENTIALS", "No initial password found. Please provide it manually.");
								return;
							}
							sshPassword = credsRes.password;
						} catch (error) {
							console.error("Failed to fetch initial password:", error);
							failShell("AUTH_FAILED", "Failed to fetch initial password");
							return;
						}
					}

					let pinnedFingerprint: string | null;
					try {
						pinnedFingerprint = (await getPinnedHostKey(claims.deviceId))?.fingerprint ?? null;
					} catch (error) {
						console.error("Failed to read pinned SSH host key:", error);
						failShell("HOST_KEY_UNAVAILABLE", "Could not verify this server's identity. Please try again.");
						return;
					}
					const acceptHostKey = typeof payload.acceptHostKey === "string" ? payload.acceptHostKey : null;
					const deviceId = claims.deviceId;
					const userId = claims.userId;
					let hostKeyRejected = false;

					sshClient = new Client();
					sshClient.on("ready", () => {
						sshClient?.shell({ term: "xterm-256color" }, (err, stream) => {
							if (err || !stream) {
								console.error("SSH Shell error:", err);
								closeWithError(ws, "SHELL_ERROR", "Failed to start SSH shell");
								return;
							}
							sshStream = stream;
							armIdle(ws);
							ws.send(JSON.stringify({ type: "connected" }));
							stream.on("data", (chunk: Buffer | string) => {
								const text = typeof chunk === "string" ? chunk : chunk.toString("utf-8");
								ws.send(JSON.stringify({ type: "data", data: text }));
							}).on("close", () => {
								ws.close();
							});
						});
					});
					sshClient.on("error", (err: Error & { level?: string }) => {
						if (hostKeyRejected) return;
						console.error("SSH Connection Error:", err);
						if (err.level === "client-authentication") {
							closeWithError(ws, "AUTH_FAILED", "Authentication failed. Password might have been changed.");
						} else {
							closeWithError(ws, "CONNECTION_ERROR", "Failed to connect to SSH");
						}
					});
					try {
						sshClient.connect({
							host: hostIp,
							port: 22,
							username: "root",
							password: sshPassword,
							readyTimeout: 15000,
							// Runs during key exchange, before the password is sent.
							hostVerifier: (key: Buffer, verify: (valid: boolean) => void) => {
								const presented = sshHostKeyFingerprint(key);
								const keyType = sshHostKeyType(key);
								const decision = decideHostKey({ pinned: pinnedFingerprint, presented, accepted: acceptHostKey });
								if (decision.kind === "trusted") {
									verify(true);
									return;
								}
								if (decision.kind === "pin") {
									pinHostKey({ deviceId, fingerprint: presented, keyType, userId })
										.then((pinned) => {
											if (pinned) {
												verify(true);
												return;
											}
											hostKeyRejected = true;
											verify(false);
											failShell("HOST_KEY_CHANGED", "This server's identity changed while connecting. Please try again.");
										})
										.catch((error) => {
											console.error("Failed to pin SSH host key:", error);
											hostKeyRejected = true;
											verify(false);
											failShell("HOST_KEY_UNAVAILABLE", "Could not save this server's identity. Please try again.");
										});
									return;
								}
								hostKeyRejected = true;
								verify(false);
								if (decision.kind === "mismatch") {
									console.warn("[vps-ssh] host key mismatch", { deviceId, expected: decision.expected, presented });
									ws.send(JSON.stringify({
										type: "error",
										code: "HOST_KEY_MISMATCH",
										message: "This server's SSH host key does not match the trusted key. The connection was stopped before any password was sent.",
										expected: decision.expected,
										fingerprint: presented,
										keyType,
									}));
								} else {
									ws.send(JSON.stringify({ type: "host_key_unknown", fingerprint: presented, keyType }));
								}
								release();
								setTimeout(() => {
									try { ws.close(); } catch { /* already closed */ }
								}, 200);
							},
						});
					} catch (error) {
						console.error("SSH Connect exception:", error);
						failShell("CONNECTION_ERROR", "Failed to connect");
					}
					return;
				}

				if (payload.type === "data" && sshStream && typeof payload.data === "string") {
					armIdle(ws);
					sshStream.write(payload.data);
				} else if (
					payload.type === "resize" &&
					sshStream &&
					typeof payload.rows === "number" &&
					typeof payload.cols === "number"
				) {
					armIdle(ws);
					sshStream.setWindow(payload.rows, payload.cols, 0, 0);
				}
			} catch (error) {
				console.error("WS message error:", error);
			}
		},
		onClose: () => {
			release();
		},
		onError: (err) => {
			console.error("WS error:", err);
			release();
		},
	};
}
