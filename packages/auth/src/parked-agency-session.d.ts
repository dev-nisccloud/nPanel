/**
 * Parked agency sessions must outlive the customer impersonation window.
 * Better Auth stores the original session behind `admin_session`; idle TTL
 * would otherwise expire it (and the cookie) while the actor is still
 * viewing a customer dashboard.
 */
export declare const PARKED_AGENCY_SESSION_TTL_SEC: number;
export type ParkedAgencySession = {
    id: string;
    token: string;
    expiresAt: Date;
    updatedAt: Date;
};
export type AdminSessionCookieValue = {
    token: string;
    dontRememberMe: string;
};
export declare function parkedAgencySessionExpiry(from?: Date): Date;
export declare function parseAdminSessionCookieValue(raw: string | null | undefined | false): AdminSessionCookieValue | null;
/**
 * Extend the parked agency session so idle timeout does not run while the
 * actor is logged in as a customer. Returns null when no parked session exists.
 */
export declare function keepParkedAgencySessionAlive(params: {
    actorUserId: string;
    sessionToken?: string | null;
    force?: boolean;
}): Promise<(ParkedAgencySession & {
    extended: boolean;
}) | null>;
export declare function createParkedAgencySession(params: {
    actorUserId: string;
    ipAddress?: string | null;
    userAgent?: string | null;
}): Promise<ParkedAgencySession>;
/** Revive or recreate the parked agency session used by Return to agency. */
export declare function ensureParkedAgencySession(params: {
    actorUserId: string;
    sessionToken?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
}): Promise<ParkedAgencySession>;
