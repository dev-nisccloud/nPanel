/** Idle timeout: session ends after this much time without activity. */
export declare const STANDARD_SESSION_MAX_AGE_SEC: number;
/** Minimum interval between DB session extension writes while the user is active. */
export declare const SESSION_TOUCH_THROTTLE_MS: number;
/** Dedupe window for IP-anomaly in-app/email alerts per session. */
export declare const SESSION_IP_ALERT_DEDUPE_SEC: number;
export declare function isSessionLifetimeExpired(expiresAt: Date, now?: Date): boolean;
export declare function nextIdleSessionExpiry(from?: Date): Date;
export declare function normalizeUserAgent(userAgent: string | null | undefined): string | null;
/**
 * Canonical client IP from proxy headers.
 *
 * Prefer platform client headers over X-Forwarded-For, and the leftmost public
 * XFF hop (original client) over the last hop. Using `.pop()` on XFF binds the
 * session to a load-balancer / Cloudflare edge IP that rotates, which makes
 * "confirm identity" reappear after a successful step-up.
 *
 * Header order matches Better Auth `advanced.ipAddress.ipAddressHeaders`.
 */
export declare function resolveClientIp(headers: Headers | null | undefined): string | null;
/**
 * Normalize a stored or header IP for comparison.
 * Accepts raw X-Forwarded-For lists, `[IPv6]:port`, IPv4:port, and IPv4-mapped IPv6.
 */
export declare function normalizeIpAddress(ipAddress: string | null | undefined): string | null;
/**
 * True when the request IP is a *different network* from the session binding.
 *
 * Exact-string IP/UA binding is a well-known false-positive source (OWASP Cookie
 * Theft Mitigation, OWASP Session Management): mobile CGNAT, dual-stack Happy
 * Eyeballs, IPv6 privacy extensions (RFC 4941), and rotating proxy hops all
 * change the raw address without a stolen cookie.
 *
 * - Missing either address is not an anomaly (header not forwarded).
 * - IPv4 vs IPv6 is treated as the same device (Happy Eyeballs).
 * - IPv4 compared at /24; IPv6 compared at /64.
 */
export declare function ipsIndicateNetworkChange(boundIp: string | null | undefined, requestIp: string | null | undefined): boolean;
export type IdleSessionExpiryReason = "idle" | "ua_mismatch" | "missing";
export type IdleSessionValidation = {
    status: "expired";
    reason?: IdleSessionExpiryReason;
} | {
    status: "valid";
    expiresAt: Date;
    extended: boolean;
    ipAnomaly?: boolean;
    rotatedToken?: string;
    userId?: string;
};
