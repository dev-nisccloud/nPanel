import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../trpc";
import { assertCanAccessPleskSite } from "../lib/plesk/hosting-access";
import { fetchWebspaceOwnerContext } from "../lib/plesk/session";
import { niscBackupEnabled } from "../lib/infra-access";
import { extractList, niscBackupCall, parseNiscBackupNumber } from "./nisc-backup/_helpers";
import { listAccountSnapshots } from "./nisc-backup/backups";

function normalizeHost(value: unknown): string {
	return typeof value === "string" ? value.trim().toLowerCase().replace(/^www\./, "").replace(/\.$/, "") : "";
}

/**
 * The backup account whose domain is exactly the subscription's domain on Plesk.
 * No username or name-prefix guessing: a near match could be another customer's account.
 */
export async function findBackupAccountForDomain(domain: string): Promise<{ id: string; domain: string } | null> {
	const host = normalizeHost(domain);
	if (!host) return null;
	const data = await niscBackupCall("listAccounts", { search: host, limit: 200 });
	for (const item of extractList(data, ["accounts", "items", "data"])) {
		if (!item || typeof item !== "object") continue;
		const row = item as Record<string, unknown>;
		if (typeof row._id === "string" && row._id && normalizeHost(row.domain) === host) {
			return { id: row._id, domain: host };
		}
	}
	return null;
}

function snapshotSummary(item: Record<string, unknown>) {
	const created = item.created ?? item.date;
	return {
		id: String(item.parent_id ?? item._id ?? ""),
		created: typeof created === "number" || typeof created === "string" ? created : null,
		sizeBytes: parseNiscBackupNumber(item.size) ?? null,
		locked: Boolean(item.locked),
	};
}

/**
 * Customer-facing backups. Every call is bound to one Plesk subscription the caller can read with
 * hosting.backups, and the backup account is resolved on the server from that subscription.
 * Read-only: restores and downloads for customers go through support until scoped versions exist.
 */
export const customerBackupsRouter = router({
	listForSubscription: protectedProcedure
		.input(
			z.object({
				siteId: z.number().int().positive(),
				teamId: z.string().min(1).optional(),
			}),
		)
		.query(async ({ input, ctx }) => {
			if (!niscBackupEnabled()) {
				throw new TRPCError({
					code: "SERVICE_UNAVAILABLE",
					message: "Backups are temporarily unavailable.",
				});
			}
			await assertCanAccessPleskSite({
				siteId: input.siteId,
				userId: ctx.session.user.id,
				role: ctx.session.user.role,
				teamId: input.teamId,
				key: "hosting.backups",
				access: "read",
			});
			const { domainName } = await fetchWebspaceOwnerContext(input.siteId);
			const account = domainName ? await findBackupAccountForDomain(domainName) : null;
			if (!account) return { domain: normalizeHost(domainName), found: false, backups: [] };
			const snapshots = await listAccountSnapshots(account.id);
			return {
				domain: account.domain,
				found: true,
				backups: snapshots.map(snapshotSummary).filter((row) => row.id),
			};
		}),
});
