import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../trpc";
import { applyPleskMailUpdate } from "./plesk/emails-update";
import { listOwnMailboxAssignments, requireOwnMailboxAssignment } from "../lib/mailbox-assignment/access";
import { fetchPleskMailbox } from "../lib/mailbox-assignment/plesk-mailbox";
import {
	MAILBOX_CAPABILITY_CATALOG,
	autoresponderError,
	capabilitiesRequiredForUpdate,
	capabilityLabel,
	deniedCapabilities,
	grantsFromFlags,
	normalizeAliasLocalParts,
	normalizeForwardingAddresses,
	passwordError,
	type MailboxUpdateRequest,
} from "../lib/mailbox-assignment/rules";

const MAX_QUOTA_BYTES = 100 * 1024 * 1024 * 1024;

const updateFieldsSchema = z.object({
	password: z.string().max(64).optional(),
	forwarding: z
		.object({
			enabled: z.boolean().optional(),
			addresses: z.array(z.string()).optional(),
		})
		.optional(),
	aliases: z.array(z.string()).optional(),
	previousAliases: z.array(z.string()).optional(),
	autoresponder: z
		.object({
			enabled: z.boolean().optional(),
			subject: z.string().optional(),
			content: z.string().optional(),
			contentType: z.string().optional(),
			charset: z.string().optional(),
			endDate: z.string().optional(),
		})
		.optional(),
	outgoingMessagesLimit: z.number().int().min(0).max(120).optional(),
	description: z.string().max(500).optional(),
	antivir: z.enum(["off", "inout", "in", "out"]).optional(),
	mailbox: z
		.object({
			enabled: z.boolean().optional(),
			quota: z.number().int().min(0).max(MAX_QUOTA_BYTES).optional(),
		})
		.optional(),
});

function requireUserId(ctx: { session: { user: { id: string } } | null }): string {
	const userId = ctx.session?.user?.id;
	if (!userId) throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in." });
	return userId;
}

function presentSettings(
	assignment: {
		emailAddress: string;
		pleskSiteId: number;
		mailName: string;
		domainName: string;
		canPassword: boolean;
		canForwarding: boolean;
		canAutoresponder: boolean;
		canQuota: boolean;
		canOutgoing: boolean;
		canAliases: boolean;
		canAntivirus: boolean;
		canDescription: boolean;
		canMailbox: boolean;
	},
	settings: Awaited<ReturnType<typeof fetchPleskMailbox>>,
) {
	return {
		emailAddress: assignment.emailAddress,
		siteId: assignment.pleskSiteId,
		mailName: assignment.mailName,
		domainName: assignment.domainName,
		capabilities: grantsFromFlags(assignment),
		mailbox: {
			enabled: settings?.enabled ?? false,
			quota: settings?.quota ?? null,
			usage: settings?.usage ?? null,
		},
		forwarding: {
			enabled: settings?.forwardingEnabled ?? false,
			addresses: settings?.forwardingAddresses ?? [],
		},
		aliases: settings?.aliases ?? [],
		autoresponder: {
			enabled: settings?.autoresponderEnabled ?? false,
			subject: settings?.autoresponderSubject ?? "",
			content: settings?.autoresponderContent ?? "",
			contentType: settings?.autoresponderContentType ?? "text/plain",
			charset: settings?.autoresponderCharset ?? "UTF-8",
			endDate: settings?.autoresponderEndDate ?? "",
		},
		antivir: settings?.antivir ?? null,
		description: settings?.description ?? "",
		outgoingMessagesLimit: settings?.outgoingMessagesLimit ?? null,
	};
}

export const assignedMailboxRouter = router({
	catalog: protectedProcedure.query(() => MAILBOX_CAPABILITY_CATALOG),

	/** Mailboxes granted to the signed-in account. */
	list: protectedProcedure.query(async ({ ctx }) => {
		const userId = requireUserId(ctx);
		const rows = await listOwnMailboxAssignments(userId);
		return rows.map((row) => ({
			id: row.id,
			emailAddress: row.emailAddress,
			mailName: row.mailName,
			domainName: row.domainName,
			siteId: row.pleskSiteId,
			capabilities: grantsFromFlags(row),
		}));
	}),

	/**
	 * Load one mailbox after checking it is assigned to the caller.
	 * The password is not returned.
	 */
	get: protectedProcedure
		.input(z.object({ emailAddress: z.string().min(3).max(320) }))
		.query(async ({ ctx, input }) => {
			const userId = requireUserId(ctx);
			const assignment = await requireOwnMailboxAssignment(userId, input.emailAddress);
			const settings = await fetchPleskMailbox(assignment.pleskSiteId, assignment.mailName);
			if (!settings) {
				throw new TRPCError({ code: "NOT_FOUND", message: "This mailbox could not be loaded." });
			}
			return presentSettings(assignment, settings);
		}),

	/**
	 * Apply a change only when every field in the request is allowed
	 * by this person's assignment.
	 */
	update: protectedProcedure
		.input(
			z.object({
				emailAddress: z.string().min(3).max(320),
			}).and(updateFieldsSchema),
		)
		.mutation(async ({ ctx, input }) => {
			const userId = requireUserId(ctx);
			const assignment = await requireOwnMailboxAssignment(userId, input.emailAddress);
			const request: MailboxUpdateRequest = {
				password: input.password,
				forwarding: input.forwarding,
				aliases: input.aliases,
				previousAliases: input.previousAliases,
				autoresponder: input.autoresponder,
				outgoingMessagesLimit: input.outgoingMessagesLimit,
				description: input.description,
				antivir: input.antivir,
				mailbox: input.mailbox,
			};
			const required = capabilitiesRequiredForUpdate(request);
			if (required.length === 0) {
				throw new TRPCError({ code: "BAD_REQUEST", message: "Nothing to update." });
			}
			const denied = deniedCapabilities(grantsFromFlags(assignment), required);
			if (denied.length > 0) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: `You cannot change ${denied.map(capabilityLabel).join(", ")} for this mailbox.`,
				});
			}

			if (request.password?.trim()) {
				const problem = passwordError(request.password);
				if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });
			}
			let forwarding = request.forwarding;
			if (forwarding) {
				const cleaned = normalizeForwardingAddresses(forwarding.addresses ?? []);
				if ("error" in cleaned) throw new TRPCError({ code: "BAD_REQUEST", message: cleaned.error });
				if (forwarding.enabled !== false && cleaned.addresses.length === 0) {
					throw new TRPCError({
						code: "BAD_REQUEST",
						message: "Add at least one forwarding address, or turn forwarding off.",
					});
				}
				forwarding = {
					enabled: forwarding.enabled !== false,
					addresses: forwarding.enabled === false ? [] : cleaned.addresses,
				};
			}
			let aliases = request.aliases;
			let previousAliases = request.previousAliases;
			if (aliases || previousAliases) {
				const next = normalizeAliasLocalParts(aliases ?? []);
				const previous = normalizeAliasLocalParts(previousAliases ?? []);
				if ("error" in next) throw new TRPCError({ code: "BAD_REQUEST", message: next.error });
				if ("error" in previous) throw new TRPCError({ code: "BAD_REQUEST", message: previous.error });
				aliases = next.aliases;
				previousAliases = previous.aliases;
			}
			if (request.autoresponder) {
				const problem = autoresponderError(request.autoresponder);
				if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });
			}
			if (request.description !== undefined && request.description.length > 500) {
				throw new TRPCError({ code: "BAD_REQUEST", message: "Description must be 500 characters or less." });
			}

			const result = await applyPleskMailUpdate({
				siteId: assignment.pleskSiteId,
				name: assignment.mailName,
				password: request.password?.trim() || undefined,
				passwordType: request.password?.trim() ? "plain" : undefined,
				forwarding,
				aliases,
				previousAliases,
				autoresponder: request.autoresponder,
				outgoingMessagesLimit: request.outgoingMessagesLimit,
				description: request.description,
				antivir: request.antivir,
				mailbox: request.mailbox,
			});
			return {
				emailAddress: assignment.emailAddress,
				message: result.message,
			};
		}),
});
