import { db, eq } from "@npanel/db";
import { session } from "@npanel/db/schema/auth";
import { invalidateSessionCache } from "@npanel/auth/session-cache";

type SessionDeleter = Pick<typeof db, "delete">;

/**
 * A suspended, banned or deactivated account must not keep a signed-in session.
 * An active account is left alone.
 */
export async function revokeSessionsIfAccountInactive(
	executor: SessionDeleter,
	userId: string,
	status: string,
): Promise<string[]> {
	if (status === "ACTIVE") return [];
	const removed = await executor
		.delete(session)
		.where(eq(session.userId, userId))
		.returning({ id: session.id });
	return removed.map((row) => row.id);
}

export async function forgetRevokedSessions(sessionIds: string[]): Promise<void> {
	await Promise.all(sessionIds.map((id) => invalidateSessionCache(id)));
}
