import { resolveClientIp } from "@npanel/auth/session-policy";

const IP_HEADERS = ["x-forwarded-for", "x-real-ip", "cf-connecting-ip"] as const;

/** Single address Better Auth can rate-limit. A multi-value X-Forwarded-For is ignored. */
export const AUTH_CLIENT_IP_HEADER = "x-nisc-client-ip";

export function readClientIpFromHeaders(headers: Headers): string | null {
  for (const name of IP_HEADERS) {
    const value = headers.get(name);
    if (value) {
      return value.split(",")[0]?.trim() || null;
    }
  }
  return null;
}

/**
 * Cloud Run sends X-Forwarded-For as "client, proxy". Better Auth only trusts
 * that header when it holds one address, otherwise every sign-in shares the
 * bucket `no-trusted-ip` (5 tries a minute) and login returns 429.
 */
export function ensureClientIpOnRequest(request: Request): Request {
  const ip = resolveClientIp(request.headers) ?? "127.0.0.1";
  const headers = new Headers(request.headers);
  headers.set(AUTH_CLIENT_IP_HEADER, ip);
  headers.set("x-forwarded-for", ip);

  if (request.method === "GET" || request.method === "HEAD") {
    return new Request(request.url, { method: request.method, headers });
  }

  return new Request(request.url, {
    method: request.method,
    headers,
    body: request.body,
    duplex: "half",
  } as RequestInit);
}
