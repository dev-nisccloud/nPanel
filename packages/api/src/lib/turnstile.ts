import { TRPCError } from "@trpc/server";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** A token is single-use at Cloudflare. The guest chat form sends it to two calls, so a pass is remembered briefly. */
const verifiedUntil = new Map<string, number>();
const REUSE_MS = 2 * 60 * 1000;

/** No-op until TURNSTILE_SECRET_KEY is set, so forms keep working before keys exist. Null means the widget never issued a token. */
export async function assertTurnstile(
  token: string | null | undefined,
  ip?: string | null,
): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return;

  const value = token?.trim() ?? "";
  if (!value) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Please complete the security check." });
  }

  const already = verifiedUntil.get(value);
  if (already && already > Date.now()) return;

  const body = new URLSearchParams({ secret, response: value });
  if (ip && ip !== "unknown") body.set("remoteip", ip);

  let success = false;
  try {
    const res = await fetch(SITEVERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(8000) });
    const data = (await res.json()) as { success?: boolean };
    success = data.success === true;
  } catch (error) {
    console.error("[turnstile] verification request failed:", error);
  }

  if (!success) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "The security check failed. Refresh the page and try again.",
    });
  }
  verifiedUntil.set(value, Date.now() + REUSE_MS);
}
