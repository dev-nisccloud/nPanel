/**
 * A second customer cannot open another team's hosting site, domain, DNS record, or subdomain.
 * Plesk is stubbed. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:localtest@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/plesk/hosting-access.integration.test.ts
 */
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { TRPCError } from "@trpc/server";

const url = process.env.AI_ACTION_IT_DATABASE_URL ?? "";
const host = (() => {
	try {
		return new URL(url.replace(/^postgres(ql)?:/, "http:")).hostname;
	} catch {
		return "";
	}
})();
const enabled = ["127.0.0.1", "localhost", "::1"].includes(host);

if (enabled) {
	delete process.env.DATABASE_POOLER_URL;
	delete process.env.UPSTASH_REDIS_REST_URL;
	delete process.env.UPSTASH_REDIS_REST_TOKEN;
	Object.assign(process.env, {
		DATABASE_URL: url,
		DB_POOL_MAX: "4",
		NODE_ENV: "test",
		BETTER_AUTH_SECRET: "x".repeat(40),
		BETTER_AUTH_URL: "http://localhost:3000",
		CORS_ORIGIN: "http://localhost:5175",
		GOOGLE_CLIENT_ID: "test",
		GOOGLE_CLIENT_SECRET: "test",
		QSTASH_ZEEPO_CANVAS_WORKER_ENDPOINT: "https://example.invalid/worker",
		REPLICATE_API_TOKEN: "test",
		PLESK_XML_ENDPOINT: "https://plesk.example.invalid/enterprise/control/agent.php",
	});
}

type PleskReply = { xml: string | null; isAuthError: boolean; isHostUnreachable: boolean };
const pleskCalls: string[] = [];

function reply(xml: string): PleskReply {
	return { xml, isAuthError: false, isHostUnreachable: false };
}

if (enabled) {
	const real = await import("./xml-client");
	mock.module("./xml-client", () => ({
		...real,
		sendPleskXmlRequest: async (xml: string) => {
			pleskCalls.push(xml);
			if (xml.includes("<dns>")) {
				return reply(`<?xml version="1.0" encoding="UTF-8"?>
<packet><dns><get_rec><result><id>9</id></result></get_rec></dns></packet>`);
			}
			if (xml.includes("<webspace>")) {
				return reply(`<?xml version="1.0" encoding="UTF-8"?>
<packet><webspace><get><result><data><gen_info><name>example-it.test</name></gen_info></data></result></get></webspace></packet>`);
			}
			if (xml.includes("<subdomain>")) {
				return reply(`<?xml version="1.0" encoding="UTF-8"?>
<packet><subdomain><get><result><id>4</id><data><name>blog</name></data></result></get></subdomain></packet>`);
			}
			return reply(`<?xml version="1.0" encoding="UTF-8"?><packet></packet>`);
		},
	}));
}

const dbMod = enabled ? await import("@npanel/db") : null;
const authMod = enabled ? await import("@npanel/db/schema/auth") : null;
const teamsMod = enabled ? await import("@npanel/db/schema/teams") : null;
const productsMod = enabled ? await import("@npanel/db/schema/products") : null;
const hostingAccessMod = enabled ? await import("./hosting-access") : null;
const dnsAccessMod = enabled ? await import("./dns-record-access") : null;
const siteDomainMod = enabled ? await import("./site-domain-access") : null;

describe.skipIf(!enabled)("hosting actions stay on the caller's site", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const user = authMod!.user;
	const team = teamsMod!.team;
	const teamMember = teamsMod!.teamMember;
	const teamMemberPermission = teamsMod!.teamMemberPermission;
	const niscProduct = productsMod!.niscProduct;
	const niscClientSubscription = productsMod!.niscClientSubscription;
	const assertCanAccessPleskSite = hostingAccessMod!.assertCanAccessPleskSite;
	const assertCanAccessHostingDomain = hostingAccessMod!.assertCanAccessHostingDomain;
	const assertDnsRecordOnSite = dnsAccessMod!.assertDnsRecordOnSite;
	const assertParentDomainOnSite = siteDomainMod!.assertParentDomainOnSite;
	const assertSubdomainOnParent = siteDomainMod!.assertSubdomainOnParent;

	const ownerId = `it-host-owner-${crypto.randomUUID()}`;
	const memberId = `it-host-member-${crypto.randomUUID()}`;
	const strangerId = `it-host-stranger-${crypto.randomUUID()}`;
	const teamId = `it-host-team-${crypto.randomUUID()}`;
	const productId = `it-host-product-${crypto.randomUUID()}`;
	const subscriptionId = `it-host-sub-${crypto.randomUUID()}`;
	const ownerMemberRowId = `it-host-owner-row-${crypto.randomUUID()}`;
	const dnsMemberRowId = `it-host-dns-row-${crypto.randomUUID()}`;
	const siteId = 8_100_000 + Math.floor(Math.random() * 100_000);

	beforeAll(async () => {
		const now = new Date();
		await db.insert(user).values([
			{ id: ownerId, name: "IT host owner", email: `${ownerId}@example.invalid`, createdAt: now, updatedAt: now },
			{ id: memberId, name: "IT host dns", email: `${memberId}@example.invalid`, createdAt: now, updatedAt: now },
			{ id: strangerId, name: "IT host stranger", email: `${strangerId}@example.invalid`, createdAt: now, updatedAt: now },
		]);
		await db.insert(team).values({
			id: teamId,
			name: "IT host team",
			slug: teamId,
			createdById: ownerId,
		});
		await db.insert(teamMember).values([
			{ id: ownerMemberRowId, teamId, userId: ownerId, role: "OWNER" },
			{ id: dnsMemberRowId, teamId, userId: memberId, role: "MEMBER" },
		]);
		await db.insert(teamMemberPermission).values({
			id: `it-host-perm-${crypto.randomUUID()}`,
			teamMemberId: dnsMemberRowId,
			permissionKey: "hosting.dns",
			access: "read",
		});
		await db.insert(niscProduct).values({
			id: productId,
			name: "IT hosting",
			category: "hosting",
			serviceType: "web_hosting",
		});
		await db.insert(niscClientSubscription).values({
			id: subscriptionId,
			teamId,
			productId,
			pricingModel: "FIXED",
			pleskFilterId: String(siteId),
			primaryDomain: "example-it.test",
			status: "ACTIVE",
		});
	});

	afterAll(async () => {
		await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, subscriptionId));
		await db.delete(niscProduct).where(eq(niscProduct.id, productId));
		await db.delete(team).where(eq(team.id, teamId));
		await db.delete(user).where(eq(user.id, ownerId));
		await db.delete(user).where(eq(user.id, memberId));
		await db.delete(user).where(eq(user.id, strangerId));
	});

	test("the owner can open the site and a host under its domain", async () => {
		await assertCanAccessPleskSite({
			siteId,
			userId: ownerId,
			role: "CUSTOMER",
			key: "hosting.dns",
			access: "read",
		});
		await assertCanAccessHostingDomain({
			domain: "blog.example-it.test",
			userId: ownerId,
			role: "CUSTOMER",
			key: "hosting.wordpress",
			access: "read",
		});
	});

	test("another signed-in customer is refused before Plesk is asked", async () => {
		const before = pleskCalls.length;
		const error = await assertCanAccessPleskSite({
			siteId,
			userId: strangerId,
			role: "CUSTOMER",
			key: "hosting.dns",
			access: "write",
		}).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
		expect(pleskCalls.length).toBe(before);

		const domainError = await assertCanAccessHostingDomain({
			domain: "example-it.test",
			userId: strangerId,
			role: "CUSTOMER",
			key: "hosting.wordpress",
			access: "read",
		}).catch((caught: unknown) => caught);
		expect(domainError).toBeInstanceOf(TRPCError);
		expect((domainError as TRPCError).code).toBe("FORBIDDEN");
	});

	test("a member with DNS read cannot open WordPress on that domain", async () => {
		await assertCanAccessPleskSite({
			siteId,
			userId: memberId,
			role: "CUSTOMER",
			key: "hosting.dns",
			access: "read",
		});
		const error = await assertCanAccessHostingDomain({
			domain: "example-it.test",
			userId: memberId,
			role: "CUSTOMER",
			key: "hosting.wordpress",
			access: "read",
		}).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
	});

	test("HQ staff can open a site they do not belong to", async () => {
		await assertCanAccessPleskSite({
			siteId,
			userId: strangerId,
			role: "AGENCY_ADMIN",
			key: "hosting.dns",
			access: "write",
		});
		await assertCanAccessHostingDomain({
			domain: "example-it.test",
			userId: strangerId,
			role: "AGENCY_ADMIN",
		});
	});

	test("a DNS record that is not in the site zone is refused", async () => {
		await assertDnsRecordOnSite(siteId, 9);
		const error = await assertDnsRecordOnSite(siteId, 99).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
	});

	test("a subdomain parent and id must belong to the site", async () => {
		await assertParentDomainOnSite(siteId, "example-it.test");
		const other = await assertParentDomainOnSite(siteId, "other.test").catch((caught: unknown) => caught);
		expect(other).toBeInstanceOf(TRPCError);
		expect((other as TRPCError).code).toBe("FORBIDDEN");

		await assertSubdomainOnParent({ parentDomain: "example-it.test", id: 4 });
		const missing = await assertSubdomainOnParent({
			parentDomain: "example-it.test",
			id: 5,
		}).catch((caught: unknown) => caught);
		expect(missing).toBeInstanceOf(TRPCError);
		expect((missing as TRPCError).code).toBe("FORBIDDEN");
	});
});
