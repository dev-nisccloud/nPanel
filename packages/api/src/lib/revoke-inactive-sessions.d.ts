import { db } from "@npanel/db";
type SessionDeleter = Pick<typeof db, "delete">;
/**
 * A suspended, banned or deactivated account must not keep a signed-in session.
 * An active account is left alone.
 */
export declare function revokeSessionsIfAccountInactive(executor: SessionDeleter, userId: string, status: string): Promise<string[]>;
export declare function forgetRevokedSessions(sessionIds: string[]): Promise<void>;
export {};
