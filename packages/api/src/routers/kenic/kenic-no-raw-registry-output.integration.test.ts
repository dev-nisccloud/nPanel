/**
 * The .ke registry's own reply (raw XML, its parsed copy, login messages, the stored
 * authorization value) must never be sent to a browser.
 *
 * The registry connection is replaced by a scripted one; no real registry is contacted.
 * Needs a local Postgres only because the shared server setup imports the database.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:localtest@127.0.0.1:55432/clean_dev \
 *     bun test src/routers/kenic/kenic-no-raw-registry-output.integration.test.ts
 */
import { EventEmitter } from "node:events";
import { afterAll, afterEach, beforeAll, describe, expect, mock, test } from "bun:test";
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
		KENIC_EPP_USERNAME: "it-registry-user",
		KENIC_EPP_PASSWORD: "it-registry-password",
	});
}

/** Stand-in for the TLS socket: the check only needs these few members. */
class ScriptedSocket extends EventEmitter {
	writable = true;
	destroyed = false;
	setTimeout() {
		return this;
	}
	destroy() {
		this.destroyed = true;
		return this;
	}
}

let frames: string[] = [];
let connectError: Error | null = null;
let lastSocket: ScriptedSocket | null = null;
let connectionCount = 0;

if (enabled) {
	const real = await import("../../lib/epp/epp-client");
	mock.module("../../lib/epp/epp-client", () => ({
		...real,
		createConnection: async () => {
			if (connectError) throw connectError;
			connectionCount += 1;
			lastSocket = new ScriptedSocket();
			return lastSocket;
		},
		connectAndReceiveGreeting: async () => ({ xml: frames.shift() ?? GREETING }),
		readFrame: async () => Buffer.from(frames.shift() ?? replyXml("1000", "Command completed successfully")),
		sendFrame: () => undefined,
	}));
}

function replyXml(code: string, msg: string, resData = ""): string {
	return `<?xml version="1.0" encoding="UTF-8"?><epp xmlns="urn:ietf:params:xml:ns:epp-1.0"><response><result code="${code}"><msg>${msg}</msg></result>${
		resData ? `<resData>${resData}</resData>` : ""
	}<trID><svTRID>SERVER-TRANSACTION-MARKER</svTRID></trID></response></epp>`;
}

const GREETING = `<?xml version="1.0"?><epp xmlns="urn:ietf:params:xml:ns:epp-1.0"><greeting><svID>GREETING-MARKER</svID></greeting></epp>`;
const LOGIN_OK = replyXml("1000", "Command completed successfully");

const checkDomain = `it-free-${crypto.randomUUID().slice(0, 8)}.co.ke`;
const checkReply = replyXml(
	"1000",
	"Command completed successfully",
	`<domain:chkData xmlns:domain="urn:ietf:params:xml:ns:domain-1.0"><domain:cd><domain:name avail="1">${checkDomain}</domain:name></domain:cd></domain:chkData>`,
);

const AUTH_HASH = "STORED-AUTH-HASH-MARKER";

function infoReply(domainName: string): string {
	return replyXml(
		"1000",
		"Command completed successfully",
		`<domain:infData xmlns:domain="urn:ietf:params:xml:ns:domain-1.0"><domain:name>${domainName}</domain:name><domain:roid>ROID-1</domain:roid><domain:status s="ok">ok</domain:status><domain:exDate>2030-01-01T00:00:00Z</domain:exDate><domain:authInfo><domain:pw>${AUTH_HASH}</domain:pw></domain:authInfo></domain:infData>`,
	);
}

const dbMod = enabled ? await import("@npanel/db") : null;
const authMod = enabled ? await import("@npanel/db/schema/auth") : null;
const teamsMod = enabled ? await import("@npanel/db/schema/teams") : null;
const productsMod = enabled ? await import("@npanel/db/schema/products") : null;
const trpcMod = enabled ? await import("../../trpc") : null;
const checkMod = enabled ? await import("./domain-check") : null;
const listMod = enabled ? await import("./domain-list") : null;
const greetingMod = enabled ? await import("./greeting") : null;
const loginMod = enabled ? await import("./login") : null;
const domainCreateMod = enabled ? await import("./domain-create") : null;
const contactCreateMod = enabled ? await import("./contact-create") : null;
const publicMod = enabled ? await import("../../lib/epp/public-check-result") : null;

function expectNoRegistryLeak(output: unknown) {
	const text = JSON.stringify(output);
	for (const marker of [
		"<epp",
		"<?xml",
		"SERVER-TRANSACTION-MARKER",
		"GREETING-MARKER",
		AUTH_HASH,
		"it-registry-user",
		"it-registry-password",
	]) {
		expect(text).not.toContain(marker);
	}
	expect(output).not.toHaveProperty("raw");
	expect(output).not.toHaveProperty("parsed");
}

describe.skipIf(!enabled)("the .ke registry reply stays on the server", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const user = authMod!.user;
	const team = teamsMod!.team;
	const teamMember = teamsMod!.teamMember;
	const niscProduct = productsMod!.niscProduct;
	const niscClientSubscription = productsMod!.niscClientSubscription;

	const checkCaller = trpcMod!.t.createCallerFactory(checkMod!.kenicDomainCheckRouter);
	const listCaller = trpcMod!.t.createCallerFactory(listMod!.kenicDomainListRouter);
	const greetingCaller = trpcMod!.t.createCallerFactory(greetingMod!.kenicGreetingRouter);
	const loginCaller = trpcMod!.t.createCallerFactory(loginMod!.kenicLoginRouter);
	const domainCreateCaller = trpcMod!.t.createCallerFactory(domainCreateMod!.kenicDomainCreateRouter);
	const contactCreateCaller = trpcMod!.t.createCallerFactory(contactCreateMod!.kenicContactCreateRouter);
	const contextFor = (userId: string | null) =>
		({
			session: userId ? { user: { id: userId, role: "CUSTOMER" } } : null,
			apiKey: null,
			ipAddress: "127.0.0.1",
		}) as never;

	const mateId = `it-kenic-mate-${crypto.randomUUID()}`;
	const ownerId = `it-kenic-owner-${crypto.randomUUID()}`;
	const staffId = `it-kenic-staff-${crypto.randomUUID()}`;
	const teamId = `it-kenic-team-${crypto.randomUUID()}`;
	const productId = `it-kenic-product-${crypto.randomUUID()}`;
	const subscriptionId = `it-kenic-sub-${crypto.randomUUID()}`;
	const ownedDomain = `it-${crypto.randomUUID().slice(0, 8)}.co.ke`;

	beforeAll(async () => {
		const now = new Date();
		await db.insert(user).values([
			{ id: ownerId, name: "IT kenic owner", email: `${ownerId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: mateId, name: "IT kenic mate", email: `${mateId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: staffId, name: "IT kenic staff", email: `${staffId}@example.invalid`, role: "AGENCY_SUPER_ADMIN", createdAt: now, updatedAt: now },
		]);
		await db.insert(team).values({ id: teamId, name: "IT kenic team", slug: teamId, createdById: ownerId });
		await db.insert(teamMember).values([
			{ id: `it-kenic-owner-row-${crypto.randomUUID()}`, teamId, userId: ownerId, role: "OWNER" },
			{ id: `it-kenic-mate-row-${crypto.randomUUID()}`, teamId, userId: mateId, role: "MEMBER" },
		]);
		await db.insert(niscProduct).values({
			id: productId,
			name: "IT kenic domains",
			category: "domains",
			serviceType: "domain_registration",
		});
		await db.insert(niscClientSubscription).values({
			id: subscriptionId,
			teamId,
			userId: ownerId,
			productId,
			pricingModel: "FIXED",
			primaryDomain: ownedDomain,
			status: "ACTIVE",
		});
	});

	afterEach(() => {
		// Stop the check from reusing the parked registry session in the next test.
		if (lastSocket) lastSocket.writable = false;
		connectError = null;
		frames = [];
	});

	afterAll(async () => {
		await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, subscriptionId));
		await db.delete(niscProduct).where(eq(niscProduct.id, productId));
		await db.delete(team).where(eq(team.id, teamId));
		for (const id of [ownerId, mateId, staffId]) await db.delete(user).where(eq(user.id, id));
	});

	test("the public check hands a visitor only the availability rows", async () => {
		frames = [GREETING, LOGIN_OK, checkReply];
		const result = await checkCaller(contextFor(null)).check({
			domains: [checkDomain],
			withFee: true,
			currency: "KES",
			periodYears: 1,
			includeRestoreFee: false,
		});
		expect(Object.keys(result)).toEqual(["normalized"]);
		expect(result.normalized?.map((row) => [row.domain, row.available])).toEqual([[checkDomain, true]]);
		expectNoRegistryLeak(result);
	});

	test("a repeat search served from the saved answer is just as clean", async () => {
		// Same question as above, so the saved answer is used and the registry is not asked again.
		const result = await checkCaller(contextFor(null)).check({
			domains: [checkDomain],
			withFee: true,
			currency: "KES",
			periodYears: 1,
			includeRestoreFee: false,
		});
		expect(Object.keys(result)).toEqual(["normalized"]);
		expectNoRegistryLeak(result);
	});

	test("warming up logs in once and the next search reuses that session", async () => {
		frames = [GREETING, LOGIN_OK];
		const warm = await checkCaller(contextFor(null)).warm();
		expect(warm.kenic).toBe(true);
		expect(Object.keys(warm).sort()).toEqual(["kenic", "openProvider"]);
		expectNoRegistryLeak(warm);

		const before = connectionCount;
		const warmDomain = `it-warm-${crypto.randomUUID().slice(0, 8)}.co.ke`;
		frames = [
			replyXml(
				"1000",
				"Command completed successfully",
				`<domain:chkData xmlns:domain="urn:ietf:params:xml:ns:domain-1.0"><domain:cd><domain:name avail="1">${warmDomain}</domain:name></domain:cd></domain:chkData>`,
			),
		];
		const result = await checkCaller(contextFor(null)).check({
			domains: [warmDomain],
			withFee: true,
			currency: "KES",
			periodYears: 1,
			includeRestoreFee: false,
		});
		expect(connectionCount).toBe(before);
		expect(result.normalized?.map((row) => [row.domain, row.available])).toEqual([[warmDomain, true]]);
	});

	test("when the registry refuses our login the visitor sees no registry message", async () => {
		frames = [GREETING, replyXml("2200", "Authentication error for it-registry-user")];
		const result = await checkCaller(contextFor(null)).check({
			domains: [`it-denied-${crypto.randomUUID().slice(0, 8)}.co.ke`],
			withFee: true,
			currency: "KES",
			periodYears: 1,
			includeRestoreFee: false,
		});
		expect(result).toEqual({ normalized: null });
		expectNoRegistryLeak(result);
	});

	test("when the registry cannot be reached the visitor gets a plain message with no technical detail", async () => {
		connectError = new Error("connect ECONNREFUSED 10.1.2.3:700");
		const error = await checkCaller(contextFor(null))
			.check({
				domains: [`it-down-${crypto.randomUUID().slice(0, 8)}.co.ke`],
				withFee: true,
				currency: "KES",
				periodYears: 1,
				includeRestoreFee: false,
			})
			.catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		if (!(error instanceof TRPCError)) throw new Error("expected the check to fail");
		expect(error.message).toBe(publicMod!.KENIC_CHECK_UNAVAILABLE_MESSAGE);
		expect(error.message).not.toContain("10.1.2.3");
		expect(error.message).not.toContain("ECONNREFUSED");
	});

	test("a teammate opening the domain sees its details but not the registry reply or stored authorization value", async () => {
		frames = [GREETING, LOGIN_OK, infoReply(ownedDomain)];
		const result = await listCaller(contextFor(mateId)).info({ domain: ownedDomain });
		expect(result.success).toBe(true);
		expect(result.data.domain).toBe(ownedDomain);
		expect(result.data.authInfoSet).toBe(true);
		expect(result.data.exDate).toBe("2030-01-01T00:00:00Z");
		expectNoRegistryLeak(result);
		expect(result.data).not.toHaveProperty("raw");
		expect(result.data).not.toHaveProperty("parsed");
	});

	test("HQ greeting, login, domain create and contact create keep the registry reply on the server", async () => {
		const staff = {
			session: { user: { id: staffId, role: "AGENCY_SUPER_ADMIN" } },
			apiKey: null,
			ipAddress: "127.0.0.1",
		} as never;

		frames = [GREETING];
		const greeting = await greetingCaller(staff).getGreeting();
		expect(greeting.received).toBe(true);
		expectNoRegistryLeak(greeting);

		frames = [GREETING, LOGIN_OK, replyXml("1000", "Command completed successfully")];
		const login = await loginCaller(staff).login();
		expect(login.success).toBe(true);
		expect(login.resultCode).toBe("1000");
		expectNoRegistryLeak(login);

		const createdDomain = `it-${crypto.randomUUID().slice(0, 8)}.co.ke`;
		frames = [
			GREETING,
			LOGIN_OK,
			replyXml(
				"1000",
				"Command completed successfully",
				`<domain:creData xmlns:domain="urn:ietf:params:xml:ns:domain-1.0"><domain:name>${createdDomain}</domain:name><domain:crDate>2026-01-01T00:00:00Z</domain:crDate><domain:exDate>2027-01-01T00:00:00Z</domain:exDate></domain:creData>`,
			),
			replyXml("1500", "logout"),
		];
		const created = await domainCreateCaller(staff).create({
			name: createdDomain,
			registrant: "CONTACT-1",
			authInfo: "secret-auth",
		});
		expect(created).toEqual({
			success: true,
			domain: createdDomain,
			crDate: "2026-01-01T00:00:00Z",
			exDate: "2027-01-01T00:00:00Z",
		});
		expectNoRegistryLeak(created);
		expect(JSON.stringify(created)).not.toContain("secret-auth");

		frames = [
			GREETING,
			LOGIN_OK,
			replyXml(
				"1000",
				"Command completed successfully",
				`<contact:creData xmlns:contact="urn:ietf:params:xml:ns:contact-1.0"><contact:id>CONTACT-NEW</contact:id><contact:crDate>2026-01-01T00:00:00Z</contact:crDate></contact:creData>`,
			),
			replyXml("1500", "logout"),
		];
		const contact = await contactCreateCaller(staff).create({
			id: "CONTACT-NEW",
			postalInfo: {
				name: "Ada Lovelace",
				street: "1 Road",
				city: "Nairobi",
				pc: "00100",
				cc: "KE",
			},
			voice: "+254.700000000",
			email: "ada@example.invalid",
			authInfo: "contact-secret",
		});
		expect(contact).toEqual({
			success: true,
			contactId: "CONTACT-NEW",
			crDate: "2026-01-01T00:00:00Z",
		});
		expectNoRegistryLeak(contact);
		expect(JSON.stringify(contact)).not.toContain("contact-secret");
	});
});
