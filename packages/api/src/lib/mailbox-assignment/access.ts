import { TRPCError } from "@trpc/server";
import { and, asc, eq, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import { mailboxAssignment } from "@npanel/db/schema/mailbox-assignment";
import { team as teamTable, teamMember } from "@npanel/db/schema/teams";
import { teamIdsLinkedToPleskSite } from "../plesk/hosting-access";
import { assertAnyTeamPermission, isAgencyUserRole } from "../team-permissions/assert";
import { normalizeMailboxEmail } from "./rules";

export async function resolveManagedMailTeam(params: {
	siteId: number;
	teamId?: string;
	userId: string;
	role: string | null | undefined;
}): Promise<string> {
	const linked = await teamIdsLinkedToPleskSite(params.siteId);
	const candidates = params.teamId ? linked.filter((id) => id === params.teamId) : linked;
	if (params.teamId && candidates.length === 0) {
		throw new TRPCError({
			code: "FORBIDDEN",
			message: "You do not have access to this resource",
		});
	}
	if (candidates.length === 0) {
		throw new TRPCError({
			code: "NOT_FOUND",
			message: "This hosting site is not linked to a company.",
		});
	}

	const manageable: string[] = [];
	for (const teamId of candidates) {
		if (await canManageTeamMail(teamId, params.userId, params.role)) manageable.push(teamId);
	}
	if (manageable.length === 0) {
		throw new TRPCError({
			code: "FORBIDDEN",
			message: "You do not have permission to assign mailboxes on this site.",
		});
	}
	if (!params.teamId && manageable.length > 1) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "Choose the company this mailbox belongs to.",
		});
	}
	return manageable[0]!;
}

async function canManageTeamMail(
	teamId: string,
	userId: string,
	role: string | null | undefined,
): Promise<boolean> {
	if (isAgencyUserRole(role)) return true;
	const [owner] = await db
		.select({ id: teamTable.id })
		.from(teamTable)
		.where(and(eq(teamTable.id, teamId), eq(teamTable.createdById, userId)))
		.limit(1);
	if (owner) return true;
	try {
		await assertAnyTeamPermission({
			teamId,
			userId,
			userRole: role,
			keys: ["hosting.mail", "emails.mail"],
			access: "write",
		});
		return true;
	} catch (error) {
		if (error instanceof TRPCError && error.code === "FORBIDDEN") return false;
		throw error;
	}
}

export async function accountIsOnTeam(userId: string, teamId: string): Promise<boolean> {
	const [member] = await db
		.select({ id: teamMember.id })
		.from(teamMember)
		.where(and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)))
		.limit(1);
	if (member) return true;
	const [owner] = await db
		.select({ id: teamTable.id })
		.from(teamTable)
		.where(and(eq(teamTable.id, teamId), eq(teamTable.createdById, userId)))
		.limit(1);
	return Boolean(owner);
}

export async function assertAssigneeOnTeam(params: {
	assigneeId: string;
	teamId: string;
	role: string | null | undefined;
}): Promise<void> {
	if (isAgencyUserRole(params.role)) return;
	if (await accountIsOnTeam(params.assigneeId, params.teamId)) return;
	throw new TRPCError({
		code: "FORBIDDEN",
		message: "You can only assign a mailbox to someone on this team.",
	});
}

export async function listTeamAccounts(teamId: string) {
	const members = await db
		.select({ id: userTable.id, name: userTable.name, email: userTable.email })
		.from(teamMember)
		.innerJoin(userTable, eq(userTable.id, teamMember.userId))
		.where(eq(teamMember.teamId, teamId));
	const [owner] = await db
		.select({ id: userTable.id, name: userTable.name, email: userTable.email })
		.from(teamTable)
		.innerJoin(userTable, eq(userTable.id, teamTable.createdById))
		.where(eq(teamTable.id, teamId))
		.limit(1);
	const byId = new Map<string, { id: string; name: string; email: string }>();
	for (const row of members) byId.set(row.id, row);
	if (owner) byId.set(owner.id, owner);
	return [...byId.values()].sort(
		(a, b) => a.name.localeCompare(b.name) || a.email.localeCompare(b.email),
	);
}

export async function listAllAccounts() {
	return db
		.select({ id: userTable.id, name: userTable.name, email: userTable.email })
		.from(userTable)
		.orderBy(asc(userTable.name), asc(userTable.email));
}

export async function findAccountByEmail(email: string) {
	const normalized = email.trim().toLowerCase();
	if (!normalized) return null;
	const [row] = await db
		.select({ id: userTable.id, email: userTable.email, name: userTable.name })
		.from(userTable)
		.where(sql`lower(${userTable.email}) = ${normalized}`)
		.limit(1);
	return row ?? null;
}

export async function requireOwnMailboxAssignment(userId: string, emailAddress: string) {
	const parsed = normalizeMailboxEmail(emailAddress);
	if (!parsed) {
		throw new TRPCError({ code: "BAD_REQUEST", message: "Enter a valid email address." });
	}
	const rows = await db
		.select()
		.from(mailboxAssignment)
		.where(
			and(eq(mailboxAssignment.userId, userId), eq(mailboxAssignment.emailAddress, parsed.emailAddress)),
		);
	if (rows.length === 0) {
		throw new TRPCError({
			code: "FORBIDDEN",
			message: "This mailbox is not assigned to you.",
		});
	}
	if (rows.length > 1) {
		throw new TRPCError({
			code: "CONFLICT",
			message: "This mailbox is assigned more than once. Ask the hosting owner to review it.",
		});
	}
	return rows[0]!;
}

export async function listOwnMailboxAssignments(userId: string) {
	return db
		.select()
		.from(mailboxAssignment)
		.where(eq(mailboxAssignment.userId, userId))
		.orderBy(asc(mailboxAssignment.emailAddress));
}
