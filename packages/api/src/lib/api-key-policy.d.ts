export declare const API_KEY_WILDCARD = "*";
export declare const API_KEY_MAX_LIFETIME_DAYS = 365;
/**
 * Procedures an API key may never call, even with a legacy wildcard: a key must not mint, list or
 * revoke keys, nor approve, run or change the policy for AI actions.
 */
export declare function isApiKeyBlockedPath(path: string): boolean;
export declare function apiKeyAllowsPath(permissions: readonly string[], path: string): boolean;
/** Returns an error message, or null when the requested permissions are acceptable for a new key. */
export declare function validateNewApiKeyPermissions(permissions: readonly string[], availablePaths: ReadonlySet<string>): string | null;
/** Returns an error message, or null when the expiry is in the future and within the maximum lifetime. */
export declare function validateNewApiKeyExpiry(expiresAt: Date | null | undefined, now: Date): string | null;
