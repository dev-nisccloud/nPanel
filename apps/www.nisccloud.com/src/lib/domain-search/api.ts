import { getAttribution, type Attribution } from "../attribution.ts";
import { trackGaEvent } from "../google-analytics.ts";

const TRPC_BASE = "/api/trpc";

export const NPANEL_APP =
  import.meta.env.VITE_NPANEL_APP_URL ?? "https://npanel.nisccloud.com";

type TrpcBatchItem = {
  result?: { data?: unknown };
  error?: { message?: string };
};

function batchEnvelope(input: unknown): Record<string, unknown> {
  return { "0": input };
}

/** Shown when the API answers with an empty or non-JSON body (restarting, proxy error, offline). */
export const SERVICE_UNAVAILABLE_MESSAGE =
  "We couldn't reach our pricing service. Check your connection and try again in a moment.";

export async function parseTrpcBatch(res: Response): Promise<unknown> {
  const text = await res.text();
  let batch: TrpcBatchItem[];
  try {
    batch = JSON.parse(text) as TrpcBatchItem[];
  } catch {
    throw new Error(SERVICE_UNAVAILABLE_MESSAGE);
  }
  if (batch[0]?.error) throw new Error(batch[0].error.message ?? "tRPC error");
  if (!res.ok) throw new Error(SERVICE_UNAVAILABLE_MESSAGE);
  return batch[0]?.result?.data;
}

function unwrapTrpcData(data: unknown): unknown {
  if (
    data &&
    typeof data === "object" &&
    "json" in data &&
    (data as { json: unknown }).json !== undefined
  ) {
    return (data as { json: unknown }).json;
  }
  return data;
}

/** Same-origin tRPC calls  proxied to npanel-server in dev (Vite) and production (server.ts). */
export async function trpcQuery<T>(procedure: string, input?: unknown): Promise<T> {
  const params = new URLSearchParams({ batch: "1" });
  if (input !== undefined) {
    params.set("input", JSON.stringify(batchEnvelope(input)));
  }
  const res = await fetch(`${TRPC_BASE}/${procedure}?${params}`, {
    signal: AbortSignal.timeout(30_000),
  });
  return unwrapTrpcData(await parseTrpcBatch(res)) as T;
}

export async function trpcMutation<T>(
  procedure: string,
  input: unknown,
  timeoutMs = 30_000,
): Promise<T> {
  const payload = withLeadTiming(procedure, input);
  const res = await fetch(`${TRPC_BASE}/${procedure}?batch=1`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batchEnvelope(payload)),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = unwrapTrpcData(await parseTrpcBatch(res)) as T;
  if (procedure === "storefront.leads.submit" && payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const attribution = record.attribution as Attribution | undefined;
    trackGaEvent("generate_lead", {
      form: typeof record.source === "string" ? record.source : "contact",
      service: typeof record.service === "string" ? record.service : undefined,
      channel: attribution?.channel,
      source: attribution?.source,
      medium: attribution?.medium,
      campaign: attribution?.campaign,
    });
  }
  return data;
}

/**
 * Website lead forms report how long the page had been open. The API uses it only to screen
 * leads: a script posting straight to the API sends no timing, and a bot submits within seconds.
 */
function withLeadTiming(procedure: string, input: unknown): unknown {
  if (procedure !== "storefront.leads.submit" || !input || typeof input !== "object") return input;
  return {
    ...(input as Record<string, unknown>),
    elapsedMs: Math.round(performance.now()),
    attribution: getAttribution(),
  };
}

/**
 * Credentialed tRPC against the nPanel *app* origin (not the raw API host, not the
 * landing origin). Session cookies are set on the nPanel SPA host via its `/api`
 * proxy  calling that host is the only reliable way to send them from www.
 */
function credentialedTrpcBase(): string {
  return `${NPANEL_APP.replace(/\/+$/, "")}/api/trpc`;
}

export async function trpcCredentialedQuery<T>(
  procedure: string,
  input?: unknown,
): Promise<T> {
  const params = new URLSearchParams({ batch: "1" });
  if (input !== undefined) {
    params.set("input", JSON.stringify(batchEnvelope(input)));
  }
  const res = await fetch(`${credentialedTrpcBase()}/${procedure}?${params}`, {
    credentials: "include",
    signal: AbortSignal.timeout(30_000),
  });
  return unwrapTrpcData(await parseTrpcBatch(res)) as T;
}

export async function trpcCredentialedMutation<T>(
  procedure: string,
  input: unknown,
): Promise<T> {
  const res = await fetch(`${credentialedTrpcBase()}/${procedure}?batch=1`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batchEnvelope(input)),
    signal: AbortSignal.timeout(30_000),
  });
  return unwrapTrpcData(await parseTrpcBatch(res)) as T;
}
