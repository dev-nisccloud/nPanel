/**
 * Who may touch which domain at the registrar.
 *
 * The registrar account belongs to Nisc Cloud and holds every customer's domains. A signed-in
 * customer must only reach domains their own account or team holds through a subscription. Nisc
 * HQ staff can reach all of them. This is checked on the server for every registrar call that
 * names a domain; hiding the button in the app is not enough because the API can be called
 * directly.
 */

import { TRPCError } from "@trpc/server";
import { and, eq, inArray, isNotNull, isNull, or } from "@npanel/db";
import { db } from "@npanel/db";
import { domain as domainTable } from "@npanel/db/schema/domains";
import { team, teamMember } from "@npanel/db/schema/teams";
import { niscClientSubscription, niscProduct } from "@npanel/db/schema/products";
import { userIsAgencyStaff } from "./domain-transfer-access";
import { domainProductSqlFilter } from "./nisc-domain-product";
import { normalizeDomainName, ownsDomain, type OwnedRegistrarDomains } from "./registrar-ownership";

export { normalizeDomainName, ownsDomain, type OwnedRegistrarDomains };

/** Team ids the user belongs to or created. */
async function teamIdsForUser(userId: string): Promise<string[]> {
	const [member, created] = await Promise.all([
		db.select({ id: teamMember.teamId }).from(teamMember).where(eq(teamMember.userId, userId)),
		db.select({ id: team.id }).from(team).where(eq(team.createdById, userId)),
	]);
	return [...new Set([...member.map((r) => r.id), ...created.map((r) => r.id)])];
}

/** Every registrar domain the user's account or teams hold. */
export async function loadOwnedRegistrarDomains(userId: string): Promise<OwnedRegistrarDomains> {
	const teamIds = await teamIdsForUser(userId);

	const subscriptionOwner =
		teamIds.length > 0
			? or(
					eq(niscClientSubscription.userId, userId),
					inArray(niscClientSubscription.teamId, teamIds),
				)
			: eq(niscClientSubscription.userId, userId);

	const domainOwner =
		teamIds.length > 0
			? or(eq(domainTable.userId, userId), inArray(domainTable.teamId, teamIds))
			: eq(domainTable.userId, userId);

	const [subscriptions, domains] = await Promise.all([
		db
			.select({
				openProviderId: niscClientSubscription.openProviderId,
				primaryDomain: niscClientSubscription.primaryDomain,
			})
			.from(niscClientSubscription)
			.innerJoin(niscProduct, eq(niscClientSubscription.productId, niscProduct.id))
			.where(
				and(
					subscriptionOwner,
					domainProductSqlFilter(),
					isNull(niscClientSubscription.upgradedToSubscriptionId),
					isNull(niscClientSubscription.downgradedToSubscriptionId),
				),
			),
		db
			.select({ openProviderId: domainTable.openProviderId, domainName: domainTable.domainName })
			.from(domainTable)
			.where(and(domainOwner, isNotNull(domainTable.openProviderId))),
	]);

	const owned: OwnedRegistrarDomains = { openProviderIds: new Set(), names: new Set() };
	for (const row of subscriptions) {
		if (row.openProviderId != null && row.openProviderId > 0) owned.openProviderIds.add(row.openProviderId);
		const name = normalizeDomainName(row.primaryDomain);
		if (name) owned.names.add(name);
	}
	for (const row of domains) {
		if (row.openProviderId > 0) owned.openProviderIds.add(row.openProviderId);
		const name = normalizeDomainName(row.domainName);
		if (name) owned.names.add(name);
	}
	return owned;
}

/**
 * Lets Nisc HQ staff through. For anyone else the domain must be held by their own account or one
 * of their teams, otherwise the call is refused before anything reaches the registrar.
 */
export async function assertCanManageRegistrarDomain(
	userId: string,
	ref: { openProviderId?: number | null; domainName?: string | null },
): Promise<void> {
	if (await userIsAgencyStaff(userId)) return;
	const owned = await loadOwnedRegistrarDomains(userId);
	if (!ownsDomain(owned, ref)) {
		throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this domain." });
	}
}

/**
 * Domains this person can unlock or take a transfer code for.
 * That is the buyer, the team creator, or a team member whose role is OWNER.
 * HQ staff are not listed here; callers treat staff as allowed for every domain.
 */
export async function loadTransferableRegistrarDomains(userId: string): Promise<OwnedRegistrarDomains> {
	const subscriptionOwner = or(
		eq(niscClientSubscription.userId, userId),
		eq(team.createdById, userId),
		and(eq(teamMember.userId, userId), eq(teamMember.role, "OWNER")),
	);
	const domainOwner = or(
		eq(domainTable.userId, userId),
		eq(team.createdById, userId),
		and(eq(teamMember.userId, userId), eq(teamMember.role, "OWNER")),
	);

	const [subscriptions, domains] = await Promise.all([
		db
			.select({
				openProviderId: niscClientSubscription.openProviderId,
				primaryDomain: niscClientSubscription.primaryDomain,
			})
			.from(niscClientSubscription)
			.innerJoin(niscProduct, eq(niscClientSubscription.productId, niscProduct.id))
			.leftJoin(team, eq(niscClientSubscription.teamId, team.id))
			.leftJoin(
				teamMember,
				and(eq(teamMember.teamId, niscClientSubscription.teamId), eq(teamMember.userId, userId)),
			)
			.where(
				and(
					subscriptionOwner,
					domainProductSqlFilter(),
					isNull(niscClientSubscription.upgradedToSubscriptionId),
					isNull(niscClientSubscription.downgradedToSubscriptionId),
				),
			),
		db
			.select({ openProviderId: domainTable.openProviderId, domainName: domainTable.domainName })
			.from(domainTable)
			.leftJoin(team, eq(domainTable.teamId, team.id))
			.leftJoin(
				teamMember,
				and(eq(teamMember.teamId, domainTable.teamId), eq(teamMember.userId, userId)),
			)
			.where(domainOwner),
	]);

	const owned: OwnedRegistrarDomains = { openProviderIds: new Set(), names: new Set() };
	for (const row of subscriptions) {
		if (row.openProviderId != null && row.openProviderId > 0) owned.openProviderIds.add(row.openProviderId);
		const name = normalizeDomainName(row.primaryDomain);
		if (name) owned.names.add(name);
	}
	for (const row of domains) {
		if (row.openProviderId > 0) owned.openProviderIds.add(row.openProviderId);
		const name = normalizeDomainName(row.domainName);
		if (name) owned.names.add(name);
	}
	return owned;
}

export type TransferAccessPurpose = "view" | "change" | "lock";

const TRANSFER_ACCESS_MESSAGE: Record<TransferAccessPurpose, string> = {
	view: "Only the account owner can see this transfer code. Ask the account owner to open it.",
	change: "Only the account owner can change this transfer code. Ask the account owner if you need a new one.",
	lock: "Only the account owner can lock or unlock this domain. Ask the account owner to change it.",
};

/**
 * Hostinger lets a shared admin manage DNS, and only the account owner can unlock a domain
 * or see its transfer code. The same rule applies to KeNIC and OpenProvider.
 * HQ staff are the registrar operator, so they can. A teammate who can open the domain still cannot.
 */
export async function assertCanTransferRegistrarDomain(
	userId: string,
	ref: { openProviderId?: number | null; domainName?: string | null },
	purpose: TransferAccessPurpose,
): Promise<void> {
	if (await userIsAgencyStaff(userId)) return;
	await assertCanManageRegistrarDomain(userId, ref);

	const transferable = await loadTransferableRegistrarDomains(userId);
	if (!ownsDomain(transferable, ref)) {
		throw new TRPCError({
			code: "FORBIDDEN",
			message: TRANSFER_ACCESS_MESSAGE[purpose],
		});
	}
}
