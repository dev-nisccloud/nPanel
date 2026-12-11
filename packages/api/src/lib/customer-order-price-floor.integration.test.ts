/**
 * Price floor for domain lines, against a local Postgres migrated with packages/db.
 * Domain prices are stubbed; no registry or registrar is called.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:pw@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/customer-order-price-floor.integration.test.ts
 *
 * Skipped when the variable is not set. Refuses any host other than localhost.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";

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

type PriceStub = ((domain: string) => Promise<number>) | null;
let transferPrice: PriceStub = null;
let registrationPrice: PriceStub = null;

if (enabled) {
	const real = await import("./storefront-cart-pricing");
	mock.module("./storefront-cart-pricing", () => ({
		...real,
		resolveDomainTransferUpsellPriceKes: (domain: string) =>
			transferPrice ? transferPrice(domain) : real.resolveDomainTransferUpsellPriceKes(domain),
		resolveDomainRetailPriceKes: (domain: string) =>
			registrationPrice ? registrationPrice(domain) : real.resolveDomainRetailPriceKes(domain),
	}));
}

describe.skipIf(!enabled)("customer order price floor: domain lines", () => {
	let db: typeof import("@npanel/db").db;
	let eq: typeof import("@npanel/db").eq;
	let niscProduct: typeof import("@npanel/db/schema/products").niscProduct;
	let assertFloor: typeof import("./customer-order-price-floor").assertCustomerOrderMeetsPriceFloor;
	const transferProductId = `it-floor-transfer-${crypto.randomUUID()}`;
	const registrationProductId = `it-floor-registration-${crypto.randomUUID()}`;

	beforeAll(async () => {
		({ db, eq } = await import("@npanel/db"));
		({ niscProduct } = await import("@npanel/db/schema/products"));
		({ assertCustomerOrderMeetsPriceFloor: assertFloor } = await import(
			"./customer-order-price-floor"
		));
		await db.insert(niscProduct).values([
			{ id: transferProductId, name: "IT transfer", category: "domains", serviceType: "domain_transfer" },
			{
				id: registrationProductId,
				name: "IT registration",
				category: "domains",
				serviceType: "domain_registration",
			},
		]);
	});

	afterAll(async () => {
		await db.delete(niscProduct).where(eq(niscProduct.id, transferProductId));
		await db.delete(niscProduct).where(eq(niscProduct.id, registrationProductId));
	});

	beforeEach(() => {
		transferPrice = async () => 2600;
		registrationPrice = async () => 2500;
	});

	const transferLine = (price: string, description = "transfer") => ({
		productId: transferProductId,
		primaryDomain: "example.co.ke",
		description,
		billingCycle: "YEARLY",
		itemPrice: price,
		itemSubtotal: price,
		metadata: { transferAuthCode: "x" },
	});

	test("a transfer line at KES 1 is refused", async () => {
		await expect(
			assertFloor([transferLine("1")], { userId: "it-user", beforePayment: true }),
		).rejects.toThrow("Prices have changed");
	});

	test("a transfer line at the server price passes", async () => {
		const result = await assertFloor([transferLine("2600")], {
			userId: "it-user",
			beforePayment: true,
		});
		expect(result.floorSubtotal).toBe(2600);
		expect(result.unchecked).toEqual([]);
	});

	test("a domain line labelled as a renewal without a subscription is refused", async () => {
		await expect(
			assertFloor([transferLine("1", "renew")], { userId: "it-user", beforePayment: true }),
		).rejects.toThrow("couldn't find the domain to renew");
		await expect(
			assertFloor([transferLine("1", "renewal")], { userId: "it-user" }),
		).rejects.toThrow("couldn't match this renewal");
	});

	test("before payment, a transfer whose price cannot be found is refused", async () => {
		transferPrice = async () => {
			throw new Error("registrar down");
		};
		await expect(
			assertFloor([transferLine("1")], { userId: "it-user", beforePayment: true }),
		).rejects.toThrow("couldn't confirm the price for example.co.ke");
	});

	test("before payment, a registration whose price cannot be found is refused", async () => {
		registrationPrice = async () => {
			throw new Error("registry down");
		};
		await expect(
			assertFloor(
				[
					{
						productId: registrationProductId,
						primaryDomain: "example.co.ke",
						billingCycle: "YEARLY",
						itemPrice: "1",
						itemSubtotal: "1",
					},
				],
				{ userId: "it-user", beforePayment: true },
			),
		).rejects.toThrow("couldn't confirm the price");
	});

	test("after payment, a missing transfer price is logged as unchecked, not refused", async () => {
		transferPrice = async () => {
			throw new Error("registrar down");
		};
		const result = await assertFloor([transferLine("2600")], { userId: "it-user" });
		expect(result.floorSubtotal).toBe(0);
		expect(result.unchecked.length).toBe(1);
	});
});
