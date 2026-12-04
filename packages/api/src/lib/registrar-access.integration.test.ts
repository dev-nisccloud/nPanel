/**
 * Only the account owner or HQ staff can unlock a domain or read its transfer code.
 * A teammate who can open the domain cannot. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:localtest@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/registrar-access.integration.test.ts
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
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
	});
}

const dbMod = enabled ? await import("@npanel/db") : null;
const authMod = enabled ? await import("@npanel/db/schema/auth") : null;
const teamsMod = enabled ? await import("@npanel/db/schema/teams") : null;
const productsMod = enabled ? await import("@npanel/db/schema/products") : null;
const accessMod = enabled ? await import("./registrar-access") : null;

describe.skipIf(!enabled)("domain transfer code stays with the account owner", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const user = authMod!.user;
	const team = teamsMod!.team;
	const teamMember = teamsMod!.teamMember;
	const niscProduct = productsMod!.niscProduct;
	const niscClientSubscription = productsMod!.niscClientSubscription;
	const assertCanManageRegistrarDomain = accessMod!.assertCanManageRegistrarDomain;
	const assertCanTransferRegistrarDomain = accessMod!.assertCanTransferRegistrarDomain;

	const ownerId = `it-xfer-owner-${crypto.randomUUID()}`;
	const mateId = `it-xfer-mate-${crypto.randomUUID()}`;
	const strangerId = `it-xfer-stranger-${crypto.randomUUID()}`;
	const staffId = `it-xfer-staff-${crypto.randomUUID()}`;
	const teamId = `it-xfer-team-${crypto.randomUUID()}`;
	const productId = `it-xfer-product-${crypto.randomUUID()}`;
	const subscriptionId = `it-xfer-sub-${crypto.randomUUID()}`;
	const domain = `it-${crypto.randomUUID().slice(0, 8)}.test`;
	const openProviderId = 800_000_000 + Math.floor(Math.random() * 100_000);

	beforeAll(async () => {
		const now = new Date();
		await db.insert(user).values([
			{ id: ownerId, name: "IT transfer owner", email: `${ownerId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: mateId, name: "IT transfer mate", email: `${mateId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: strangerId, name: "IT transfer stranger", email: `${strangerId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: staffId, name: "IT transfer staff", email: `${staffId}@example.invalid`, role: "AGENCY_ADMIN", createdAt: now, updatedAt: now },
		]);
		await db.insert(team).values({
			id: teamId,
			name: "IT transfer team",
			slug: teamId,
			createdById: ownerId,
		});
		await db.insert(teamMember).values([
			{ id: `it-xfer-owner-row-${crypto.randomUUID()}`, teamId, userId: ownerId, role: "OWNER" },
			{ id: `it-xfer-mate-row-${crypto.randomUUID()}`, teamId, userId: mateId, role: "MEMBER" },
		]);
		await db.insert(niscProduct).values({
			id: productId,
			name: "IT domains",
			category: "domains",
			serviceType: "domain_registration",
		});
		await db.insert(niscClientSubscription).values({
			id: subscriptionId,
			teamId,
			userId: ownerId,
			productId,
			pricingModel: "FIXED",
			primaryDomain: domain,
			openProviderId,
			status: "ACTIVE",
		});
	});

	afterAll(async () => {
		await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, subscriptionId));
		await db.delete(niscProduct).where(eq(niscProduct.id, productId));
		await db.delete(team).where(eq(team.id, teamId));
		for (const id of [ownerId, mateId, strangerId, staffId]) {
			await db.delete(user).where(eq(user.id, id));
		}
	});

	test("the account owner can unlock the domain by name or registrar id", async () => {
		await assertCanTransferRegistrarDomain(ownerId, { domainName: domain }, "view");
		await assertCanTransferRegistrarDomain(ownerId, { openProviderId }, "lock");
	});

	test("a teammate can open the domain but cannot unlock it or read the transfer code", async () => {
		await assertCanManageRegistrarDomain(mateId, { domainName: domain });
		await assertCanManageRegistrarDomain(mateId, { openProviderId });
		const error = await assertCanTransferRegistrarDomain(mateId, { domainName: domain }, "view").catch(
			(caught: unknown) => caught,
		);
		const byId = await assertCanTransferRegistrarDomain(mateId, { openProviderId }, "lock").catch(
			(caught: unknown) => caught,
		);
		expect(byId).toBeInstanceOf(TRPCError);
		expect((byId as TRPCError).code).toBe("FORBIDDEN");
		expect((byId as TRPCError).message).toBe(
			"Only the account owner can lock or unlock this domain. Ask the account owner to change it.",
		);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
		expect((error as TRPCError).message).toBe(
			"Only the account owner can see this transfer code. Ask the account owner to open it.",
		);
	});

	test("another customer is refused", async () => {
		const error = await assertCanTransferRegistrarDomain(strangerId, { domainName: domain }, "view").catch(
			(caught: unknown) => caught,
		);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
		expect((error as TRPCError).message).toBe("You do not have access to this domain.");
	});

	test("HQ staff can unlock a domain they do not own", async () => {
		await assertCanTransferRegistrarDomain(staffId, { domainName: domain }, "change");
	});
});
