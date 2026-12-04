import { randomUUID } from "node:crypto";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import { mailboxAssignment } from "@npanel/db/schema/mailbox-assignment";
import { protectedProcedure, router } from "../trpc";
import {
	assertAssigneeOnTeam,
	findAccountByEmail,
	listAllAccounts,
	listTeamAccounts,
	resolveManagedMailTeam,
} from "../lib/mailbox-assignment/access";
import { isAgencyUserRole } from "../lib/team-permissions/assert";
import { fetchPleskMailbox } from "../lib/mailbox-assignment/plesk-mailbox";
import {
	MAILBOX_CAPABILITY_CATALOG,
	flagsFromGrants,
	grantsFromFlags,
	mailboxEmailAddress,
	normalizeDomainName,
	normalizeMailName,
	type MailboxCapabilityGrants,
} from "../lib/mailbox-assignment/rules";

const capabilitySchema = z.object({
	password: z.boolean(),
	forwarding: z.boolean(),
	autoresponder: z.boolean(),
	quota: z.boolean(),
	outgoing: z.boolean(),
	aliases: z.boolean(),
	antivirus: z.boolean(),
	description: z.boolean(),
	mailbox: z.boolean(),
});

function requireUser(ctx: { session: { user: { id: string; role?: string | null } } | null }) {
	const userId = ctx.session?.user?.id;
	if (!userId) {
		throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in." });
	}
	return { userId, role: ctx.session?.user?.role ?? null };
}

function presentAssignment(row: typeof mailboxAssignment.$inferSelect, account: { name: string; email: string }) {
	return {
		id: row.id,
		emailAddress: row.emailAddress,
		mailName: row.mailName,
		domainName: row.domainName,
		siteId: row.pleskSiteId,
		accountUserId: row.userId,
		accountName: account.name,
		accountEmail: account.email,
		capabilities: grantsFromFlags(row),
		updatedAt: row.updatedAt.toISOString(),
	};
}

export const mailboxAssignmentRouter = router({
	catalog: protectedProcedure.query(() => MAILBOX_CAPABILITY_CATALOG),

	/**
	 * People who can be given this mailbox.
	 * A team id limits the list to that team. Without one, only agency staff receive every account.
	 */
	listAssigneeOptions: protectedProcedure
		.input(
			z.object({
				siteId: z.number().int().positive(),
				teamId: z.string().min(1).optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const actor = requireUser(ctx);
			if (input.teamId) {
				await resolveManagedMailTeam({
					siteId: input.siteId,
					teamId: input.teamId,
					userId: actor.userId,
					role: actor.role,
				});
				return { scope: "team" as const, users: await listTeamAccounts(input.teamId) };
			}
			if (!isAgencyUserRole(actor.role)) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "You do not have access to this resource",
				});
			}
			return { scope: "all" as const, users: await listAllAccounts() };
		}),

	listForSite: protectedProcedure
		.input(
			z.object({
				siteId: z.number().int().positive(),
				teamId: z.string().min(1).optional(),
				mailName: z.string().min(1).max(64).optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const actor = requireUser(ctx);
			const teamId = await resolveManagedMailTeam({
				siteId: input.siteId,
				teamId: input.teamId,
				userId: actor.userId,
				role: actor.role,
			});
			const mailName = input.mailName ? normalizeMailName(input.mailName) : null;
			if (input.mailName && !mailName) {
				throw new TRPCError({ code: "BAD_REQUEST", message: "That mailbox name is not valid." });
			}
			const rows = await db
				.select({
					assignment: mailboxAssignment,
					accountName: userTable.name,
					accountEmail: userTable.email,
				})
				.from(mailboxAssignment)
				.innerJoin(userTable, eq(userTable.id, mailboxAssignment.userId))
				.where(
					and(
						eq(mailboxAssignment.pleskSiteId, input.siteId),
						eq(mailboxAssignment.teamId, teamId),
						...(mailName ? [eq(mailboxAssignment.mailName, mailName)] : []),
					),
				)
				.orderBy(asc(mailboxAssignment.emailAddress), asc(userTable.email));
			return rows.map((row) =>
				presentAssignment(row.assignment, { name: row.accountName, email: row.accountEmail }),
			);
		}),

	save: protectedProcedure
		.input(
			z.object({
				siteId: z.number().int().positive(),
				teamId: z.string().min(1).optional(),
				mailName: z.string().min(1).max(64),
				domainName: z.string().min(1).max(253),
				accountEmail: z.string().trim().email(),
				capabilities: capabilitySchema,
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const actor = requireUser(ctx);
			const teamId = await resolveManagedMailTeam({
				siteId: input.siteId,
				teamId: input.teamId,
				userId: actor.userId,
				role: actor.role,
			});
			const mailName = normalizeMailName(input.mailName);
			const domainName = normalizeDomainName(input.domainName);
			const emailAddress = mailName && domainName ? mailboxEmailAddress(mailName, domainName) : null;
			if (!mailName || !domainName || !emailAddress) {
				throw new TRPCError({ code: "BAD_REQUEST", message: "That mailbox address is not valid." });
			}

			const existing = await fetchPleskMailbox(input.siteId, mailName);
			if (!existing) {
				throw new TRPCError({ code: "NOT_FOUND", message: "That mailbox is not on this site." });
			}

			const account = await findAccountByEmail(input.accountEmail);
			if (!account) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "No account uses that email. The person needs an nPanel account before a mailbox can be assigned.",
				});
			}
			await assertAssigneeOnTeam({
				assigneeId: account.id,
				teamId,
				role: actor.role,
			});

			const grants = input.capabilities as MailboxCapabilityGrants;
			const flags = flagsFromGrants(grants);
			const now = new Date();
			const [saved] = await db
				.insert(mailboxAssignment)
				.values({
					id: randomUUID(),
					userId: account.id,
					teamId,
					pleskSiteId: input.siteId,
					mailName,
					domainName,
					emailAddress,
					...flags,
					assignedById: actor.userId,
					createdAt: now,
					updatedAt: now,
				})
				.onConflictDoUpdate({
					target: [mailboxAssignment.userId, mailboxAssignment.pleskSiteId, mailboxAssignment.mailName],
					set: {
						teamId,
						domainName,
						emailAddress,
						...flags,
						assignedById: actor.userId,
						updatedAt: now,
					},
				})
				.returning({ id: mailboxAssignment.id, emailAddress: mailboxAssignment.emailAddress });

			return {
				id: saved?.id ?? "",
				emailAddress: saved?.emailAddress ?? emailAddress,
				accountEmail: account.email,
			};
		}),

	revoke: protectedProcedure
		.input(z.object({ id: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			const actor = requireUser(ctx);
			const [row] = await db
				.select()
				.from(mailboxAssignment)
				.where(eq(mailboxAssignment.id, input.id))
				.limit(1);
			if (!row) {
				throw new TRPCError({ code: "NOT_FOUND", message: "That assignment was not found." });
			}
			await resolveManagedMailTeam({
				siteId: row.pleskSiteId,
				teamId: row.teamId,
				userId: actor.userId,
				role: actor.role,
			});
			await db.delete(mailboxAssignment).where(eq(mailboxAssignment.id, row.id));
			return { id: row.id, emailAddress: row.emailAddress };
		}),
});
