import { TRPCError } from "@trpc/server";
import { eq } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";

const AGENCY_ROLES = new Set(["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"]);

/**
 * Infrastructure access (JetBackup, Plesk diagnostics, server-wide settings) is deny-by-default.
 * Being signed in, being agency staff or being AGENCY_SUPER_ADMIN grants nothing on its own:
 * the user id must also be listed in the environment.
 *
 *   NPANEL_INFRA_ADMIN_USER_IDS  read and routine operations
 *   NPANEL_INFRA_OWNER_USER_IDS  master key, deletions, disaster recovery (owners are also admins)
 *   NPANEL_NISC_BACKUP_ENABLED   must be exactly "true" or every niscBackup procedure is refused
 */
export type InfraTier = "admin" | "owner";

function idList(name: string): Set<string> {
	const raw = process.env[name] ?? "";
	return new Set(
		raw
			.split(",")
			.map((id) => id.trim())
			.filter(Boolean),
	);
}

export function infraUserIds(tier: InfraTier): Set<string> {
	const owners = idList("NPANEL_INFRA_OWNER_USER_IDS");
	if (tier === "owner") return owners;
	return new Set([...idList("NPANEL_INFRA_ADMIN_USER_IDS"), ...owners]);
}

export function niscBackupEnabled(): boolean {
	return process.env.NPANEL_NISC_BACKUP_ENABLED === "true";
}

export const INFRA_FORBIDDEN_MESSAGE = "You do not have permission to perform this infrastructure action.";

export type InfraCaller = {
	userId: string | undefined;
	apiKeyId?: string | undefined;
	impersonatedBy?: string | null | undefined;
	mfaRequired?: boolean | undefined;
	mfaVerified?: boolean | undefined;
};

function forbidden(): TRPCError {
	return new TRPCError({ code: "FORBIDDEN", message: INFRA_FORBIDDEN_MESSAGE });
}

/** Throws unless the caller is an explicitly listed, active, interactive infrastructure user. */
export async function assertInfraAccess(caller: InfraCaller, tier: InfraTier): Promise<void> {
	const userId = caller.userId;
	if (!userId) {
		throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required" });
	}
	if (caller.apiKeyId || caller.impersonatedBy) throw forbidden();
	if (!infraUserIds(tier).has(userId)) throw forbidden();
	if (tier === "owner" && !(caller.mfaRequired && caller.mfaVerified)) {
		throw new TRPCError({
			code: "FORBIDDEN",
			message: "Infrastructure owner actions require a session verified with two-factor authentication.",
		});
	}

	const [row] = await db
		.select({
			role: userTable.role,
			status: userTable.status,
			banned: userTable.banned,
			agencyRoleId: userTable.agencyRoleId,
		})
		.from(userTable)
		.where(eq(userTable.id, userId))
		.limit(1);
	if (!row || row.status !== "ACTIVE" || row.banned) throw forbidden();
	if (!AGENCY_ROLES.has(row.role ?? "") && !row.agencyRoleId?.trim()) throw forbidden();
}

export function infraCallerFromContext(ctx: {
	session?: { user?: { id?: string }; session?: unknown } | null;
	apiKey?: { id: string } | null;
	mfaRequired?: boolean;
	mfaVerified?: boolean;
}): InfraCaller {
	const session = ctx.session?.session as { impersonatedBy?: string | null } | undefined;
	return {
		userId: ctx.session?.user?.id,
		apiKeyId: ctx.apiKey?.id,
		impersonatedBy: session?.impersonatedBy,
		mfaRequired: ctx.mfaRequired,
		mfaVerified: ctx.mfaVerified,
	};
}
