import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import {
  adminAccessRoles,
  adminAcController,
} from "@npanel/auth/admin-access";

import { forgetSessionCheckAfterAuthCall, rememberSessionCheck } from "@/lib/session-gate";

function normalizeOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/+$/, "");
}

// Always use same-origin `/api/*`. Vite (dev) and apps/web/server.ts (prod) proxy to the API.
// Direct cross-origin calls to the Cloud Run server break OAuth state cookies (state_mismatch).
const baseURL = undefined;

/** Direct API origin - only for WebSockets and other non-proxied backend connections. */
export const serverBaseURL: string | undefined = normalizeOrigin(import.meta.env.VITE_SERVER_URL);

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedPath;
}

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
    onResponse(context) {
      const url = String(context.request.url);
      // A successful sign-in must count as logged in before the next navigation.
      // Forgetting here made the session gate re-check immediately, lose the race
      // with the new cookie, and bounce the user out and back in.
      if (context.response.ok && /\/sign-in\b/.test(url)) {
        rememberSessionCheck(true);
        return;
      }
      forgetSessionCheckAfterAuthCall(url);
    },
    onError(e) {
      console.error("Auth client error:", e);
    },
  },
  plugins: [
    adminClient({
      ac: adminAcController,
      roles: adminAccessRoles,
    }),
  ],
});
