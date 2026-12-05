import { redirect, type DataStrategyResult, type LoaderFunctionArgs } from "react-router";

import { authClient } from "@/lib/auth-client";
import {
  hasRecentlyConfirmedSession,
  isPublicPath,
  loginRedirectUrl,
  normalizePathname,
  rememberSessionCheck,
} from "@/lib/session-gate";

let pendingCheck: Promise<boolean> | null = null;

type SessionCheck = "yes" | "no" | "unknown";

/** Session the sign-in response already stored, before the next getSession round-trip. */
function clientSessionPresent(): boolean {
  const store = (authClient as { $store?: { atoms?: { session?: { get?: () => { data?: { user?: unknown } | null } } } } }).$store;
  const value = store?.atoms?.session?.get?.();
  return Boolean(value?.data?.user);
}

function hasSession(): Promise<boolean> {
  if (hasRecentlyConfirmedSession()) return Promise.resolve(true);
  pendingCheck ??= checkSession()
    .then((result) => {
      if (result === "yes") rememberSessionCheck(true);
      else if (result === "no") rememberSessionCheck(false);
      // "unknown" is a slow or failed check, not a logout. Don't cache it.
      return result !== "no";
    })
    .finally(() => {
      pendingCheck = null;
    });
  return pendingCheck;
}

async function checkSession(): Promise<SessionCheck> {
  if (clientSessionPresent()) return "yes";
  try {
    // Don't hang hydration. A timeout is not a signed-out session: treating it
    // as one bounces a fresh login to /auth/login and straight back in.
    const res = await Promise.race([
      authClient.getSession(),
      new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 4000)),
    ]);

    if (clientSessionPresent()) return "yes";
    if (res === "timeout") return "unknown";
    if (!res || res.error) return "no";
    return res.data?.user ? "yes" : "no";
  } catch (err) {
    console.warn("[sessionGateClientMiddleware] hasSession catch:", err);
    return clientSessionPresent() ? "yes" : "unknown";
  }
}

/**
 * Client middleware  runs on navigations (and on hydration when root `clientLoader.hydrate` is true).
 * Public routes pass through; others require a session.
 */
export async function sessionGateClientMiddleware(
  { request }: LoaderFunctionArgs,
  next: () => Promise<Record<string, DataStrategyResult>>,
): Promise<void | Record<string, DataStrategyResult>> {
  const url = new URL(request.url);
  const pathname = normalizePathname(url.pathname);

  if (isPublicPath(pathname)) {
    return next();
  }

  let loggedIn = false;
  try {
    loggedIn = await hasSession();
  } catch (err) {
    console.error(
      "[sessionGateClientMiddleware] getSession failed (allowing navigation):",
      err instanceof Error ? err.message : String(err),
    );
    return next();
  }

  if (loggedIn) {
    return next();
  }

  throw redirect(loginRedirectUrl(pathname));
}
