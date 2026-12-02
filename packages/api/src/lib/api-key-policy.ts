export const API_KEY_WILDCARD = "*";
export const API_KEY_MAX_LIFETIME_DAYS = 365;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Approval decisions, execution and policy changes need a signed-in person. */
const API_KEY_BLOCKED_PROCEDURES = new Set([
  "aiActions.approve",
  "aiActions.reject",
  "aiActions.execute",
  "aiActions.setPolicy",
  "businessProfile.update",
]);

/**
 * Procedures an API key may never call, even with a legacy wildcard: a key must not mint, list or
 * revoke keys, nor approve, run or change the policy for AI actions.
 */
export function isApiKeyBlockedPath(path: string): boolean {
  return path === "apiKeys" || path.startsWith("apiKeys.") || API_KEY_BLOCKED_PROCEDURES.has(path);
}

export function apiKeyAllowsPath(permissions: readonly string[], path: string): boolean {
  if (isApiKeyBlockedPath(path)) return false;
  return permissions.includes(API_KEY_WILDCARD) || permissions.includes(path);
}

/** Returns an error message, or null when the requested permissions are acceptable for a new key. */
export function validateNewApiKeyPermissions(
  permissions: readonly string[],
  availablePaths: ReadonlySet<string>,
): string | null {
  if (permissions.length === 0) return "Select at least one endpoint.";
  if (permissions.includes(API_KEY_WILDCARD)) {
    return "Full-access keys are no longer issued. Select the endpoints this key needs.";
  }
  const blocked = permissions.find(isApiKeyBlockedPath);
  if (blocked) return `API keys cannot be granted ${blocked}.`;
  const unknown = permissions.find((p) => !availablePaths.has(p));
  if (unknown) return `Unknown endpoint: ${unknown}`;
  return null;
}

/** Returns an error message, or null when the expiry is in the future and within the maximum lifetime. */
export function validateNewApiKeyExpiry(expiresAt: Date | null | undefined, now: Date): string | null {
  if (!expiresAt) return "An expiry date is required.";
  if (expiresAt.getTime() <= now.getTime()) return "The expiry date must be in the future.";
  if (expiresAt.getTime() - now.getTime() > API_KEY_MAX_LIFETIME_DAYS * DAY_MS) {
    return `API keys can be valid for at most ${API_KEY_MAX_LIFETIME_DAYS} days.`;
  }
  return null;
}
