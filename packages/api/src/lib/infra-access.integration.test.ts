/**
 * P0 regression: JetBackup, Plesk diagnostics, database moves and WordPress server actions are refused
 * for everyone who is not explicitly allowed, and refused before any upstream call.
 * JetBackup and Plesk are mocked. Nothing here reaches a real server. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://it_runner:...@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/infra-access.integration.test.ts
 */
import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";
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
		PLESK_REST_ENDPOINT: "https://plesk.example.invalid/api/modules/wp-toolkit",
		PLESK_SECRET_KEY: "test-not-a-real-key",
		PLESK_PUBLIC_HOSTNAME: "plesk.example.invalid",
		VITE_PUBLIC_PLESK_HOST: "plesk.example.invalid",
	});
}

const siteA = 8_200_000 + Math.floor(Math.random() * 50_000);
const siteA2 = siteA + 60_000;
const siteB = siteA + 120_000;
const domainA = `a-${crypto.randomUUID().slice(0, 8)}.test`;
const foreignInstallation = 7_700_001;

type Call = { fn: string; params: Record<string, unknown> };
const backupCalls: Call[] = [];
const pleskXmlCalls: string[] = [];
const pleskRestCalls: string[] = [];
let accountsReply: unknown[] = [];
let backupsReply: unknown[] = [];
let databaseWebspace = siteA;

function xmlReply(xml: string) {
	return { xml, isAuthError: false, isHostUnreachable: false };
}

let realSendNiscBackupRequest: ((fn: string, params?: Record<string, unknown>) => Promise<unknown>) | null = null;

if (enabled) {
	const realClient = await import("./nisc-backup/client");
	realSendNiscBackupRequest = realClient.sendNiscBackupRequest;
	mock.module("./nisc-backup/client", () => ({
		...realClient,
		sendNiscBackupRequest: async (fn: string, params: Record<string, unknown> = {}) => {
			backupCalls.push({ fn, params });
			if (fn === "listAccounts") return { success: true, data: { accounts: accountsReply } };
			if (fn === "listBackups") return { success: true, data: { backups: backupsReply } };
			return { success: true, data: { ok: true } };
		},
		fetchNiscBackupDownloadArchive: async () => {
			backupCalls.push({ fn: "downloadArchive", params: {} });
			return { success: false, statusCode: 404 };
		},
	}));

	const realXml = await import("./plesk/xml-client");
	mock.module("./plesk/xml-client", () => ({
		...realXml,
		sendPleskXmlRequest: async (xml: string) => {
			pleskXmlCalls.push(xml);
			if (xml.includes("<get-db>")) {
				return xmlReply(`<?xml version="1.0"?><packet><database><get-db><result><status>ok</status><id>55</id><name>shop</name><type>mysql</type><webspace-id>${databaseWebspace}</webspace-id></result></get-db></database></packet>`);
			}
			if (xml.includes("<assign-to-subscription>")) {
				return xmlReply(`<?xml version="1.0"?><packet><database><assign-to-subscription><result><status>ok</status></result></assign-to-subscription></database></packet>`);
			}
			if (xml.includes("<webspace>")) {
				return xmlReply(`<?xml version="1.0"?><packet><webspace><get><result><status>ok</status><data><gen_info><name>${domainA}</name><owner-login>cust-a</owner-login></gen_info></data></result></get></webspace></packet>`);
			}
			return xmlReply(`<?xml version="1.0"?><packet><server><get><result><status>ok</status></result></get></server></packet>`);
		},
	}));

	const realRest = await import("./plesk/rest-client");
	mock.module("./plesk/rest-client", () => ({
		...realRest,
		sendPleskRestRequest: async (endpoint: string) => {
			pleskRestCalls.push(endpoint);
			if (endpoint === `/v1/installations/${foreignInstallation}`) {
				return { data: { domain: { name: "someone-else.test" } }, statusCode: 200, isAuthError: false, isHostUnreachable: false };
			}
			return { data: {}, statusCode: 200, isAuthError: false, isHostUnreachable: false };
		},
	}));
}

const dbMod = enabled ? await import("@npanel/db") : null;
const authMod = enabled ? await import("@npanel/db/schema/auth") : null;
const teamsMod = enabled ? await import("@npanel/db/schema/teams") : null;
const productsMod = enabled ? await import("@npanel/db/schema/products") : null;
const trpcMod = enabled ? await import("../trpc") : null;
const backupGroupMod = enabled ? await import("../routers/groups/nisc-backup") : null;
const customerBackupsMod = enabled ? await import("../routers/customer-backups") : null;
const assignMod = enabled ? await import("../routers/plesk/databases-assign") : null;
const healthMod = enabled ? await import("../routers/plesk/health-check") : null;
const plansMod = enabled ? await import("../routers/plesk/service-plans") : null;
const wpFeaturesMod = enabled ? await import("../routers/plesk/wp-features") : null;

describe.skipIf(!enabled)("P0 infrastructure authorization", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const { user } = authMod!;
	const { team, teamMember } = teamsMod!;
	const { niscProduct, niscClientSubscription } = productsMod!;
	const t = trpcMod!.t;
	const appRouter = trpcMod!.router({
		niscBackup: backupGroupMod!.niscBackupRouter,
		customerBackups: customerBackupsMod!.customerBackupsRouter,
		plesk: trpcMod!.router({
			databasesAssign: assignMod!.databasesAssignRouter,
			healthCheck: healthMod!.pleskHealthCheckRouter,
			servicePlans: plansMod!.servicePlansRouter,
			wpFeatures: wpFeaturesMod!.wpFeaturesRouter,
		}),
	});
	const createCaller = t.createCallerFactory(appRouter);

	const tag = crypto.randomUUID().slice(0, 8);
	const ids = {
		customerA: `it-p0-cust-a-${tag}`,
		customerB: `it-p0-cust-b-${tag}`,
		staff: `it-p0-staff-${tag}`,
		superAdmin: `it-p0-super-${tag}`,
		infraAdmin: `it-p0-infra-admin-${tag}`,
		infraOwner: `it-p0-infra-owner-${tag}`,
		suspendedAdmin: `it-p0-suspended-${tag}`,
		listedCustomer: `it-p0-listed-cust-${tag}`,
	};
	const teamA = `it-p0-team-a-${tag}`;
	const teamB = `it-p0-team-b-${tag}`;
	const productId = `it-p0-product-${tag}`;
	const subIds = [`it-p0-sub-a-${tag}`, `it-p0-sub-a2-${tag}`, `it-p0-sub-b-${tag}`];

	type Caller = ReturnType<typeof createCaller>;
	const as = (
		userId: string | null,
		role = "CUSTOMER",
		extra: { mfa?: boolean; impersonatedBy?: string; apiKey?: boolean } = {},
	): Caller =>
		createCaller({
			session: userId
				? { user: { id: userId, role }, session: { id: `s-${userId}`, impersonatedBy: extra.impersonatedBy ?? null } }
				: null,
			apiKey: extra.apiKey ? { id: "it-key", permissions: ["*"] } : null,
			ipAddress: "127.0.0.1",
			mfaRequired: Boolean(extra.mfa),
			mfaVerified: true,
		} as never);

	const upstreamCount = () => backupCalls.length + pleskXmlCalls.length + pleskRestCalls.length;

	async function codeOf(promise: Promise<unknown>): Promise<string> {
		const error = await promise.then(() => null, (caught: unknown) => caught);
		if (error === null) return "OK";
		if (error instanceof TRPCError) return error.code;
		throw error;
	}

	beforeAll(async () => {
		const now = new Date();
		const row = (id: string, role: string, status = "ACTIVE") => ({
			id,
			name: id,
			email: `${id}@example.invalid`,
			role,
			status,
			createdAt: now,
			updatedAt: now,
		});
		await db.insert(user).values([
			row(ids.customerA, "CUSTOMER"),
			row(ids.customerB, "CUSTOMER"),
			row(ids.staff, "AGENCY_USER"),
			row(ids.superAdmin, "AGENCY_SUPER_ADMIN"),
			row(ids.infraAdmin, "AGENCY_ADMIN"),
			row(ids.infraOwner, "AGENCY_SUPER_ADMIN"),
			row(ids.suspendedAdmin, "AGENCY_ADMIN", "SUSPENDED"),
			row(ids.listedCustomer, "CUSTOMER"),
		] as never);
		await db.insert(team).values([
			{ id: teamA, name: "P0 team A", slug: teamA, createdById: ids.customerA },
			{ id: teamB, name: "P0 team B", slug: teamB, createdById: ids.customerB },
		]);
		await db.insert(teamMember).values([
			{ id: `${teamA}-m`, teamId: teamA, userId: ids.customerA, role: "OWNER" },
			{ id: `${teamB}-m`, teamId: teamB, userId: ids.customerB, role: "OWNER" },
		]);
		await db.insert(niscProduct).values({ id: productId, name: "P0 hosting", category: "hosting", serviceType: "web_hosting" });
		await db.insert(niscClientSubscription).values([
			{ id: subIds[0]!, teamId: teamA, productId, pricingModel: "FIXED", pleskFilterId: String(siteA), primaryDomain: domainA, status: "ACTIVE" },
			{ id: subIds[1]!, teamId: teamA, productId, pricingModel: "FIXED", pleskFilterId: String(siteA2), primaryDomain: `two-${domainA}`, status: "ACTIVE" },
			{ id: subIds[2]!, teamId: teamB, productId, pricingModel: "FIXED", pleskFilterId: String(siteB), primaryDomain: `b-${domainA}`, status: "ACTIVE" },
		]);
		process.env.NPANEL_INFRA_ADMIN_USER_IDS = [ids.infraAdmin, ids.suspendedAdmin, ids.listedCustomer].join(",");
		process.env.NPANEL_INFRA_OWNER_USER_IDS = ids.infraOwner;
	});

	afterAll(async () => {
		for (const id of subIds) await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, id));
		await db.delete(niscProduct).where(eq(niscProduct.id, productId));
		await db.delete(team).where(eq(team.id, teamA));
		await db.delete(team).where(eq(team.id, teamB));
		for (const id of Object.values(ids)) await db.delete(user).where(eq(user.id, id));
		delete process.env.NPANEL_INFRA_ADMIN_USER_IDS;
		delete process.env.NPANEL_INFRA_OWNER_USER_IDS;
		delete process.env.NPANEL_NISC_BACKUP_ENABLED;
	});

	beforeEach(() => {
		backupCalls.length = 0;
		pleskXmlCalls.length = 0;
		pleskRestCalls.length = 0;
		accountsReply = [];
		backupsReply = [];
		databaseWebspace = siteA;
		process.env.NPANEL_NISC_BACKUP_ENABLED = "true";
	});

	describe("JetBackup kill switch", () => {
		test("with the switch off every caller, owners included, is refused and JetBackup is never called", async () => {
			delete process.env.NPANEL_NISC_BACKUP_ENABLED;
			const owner = as(ids.infraOwner, "AGENCY_SUPER_ADMIN", { mfa: true });
			expect(await codeOf(owner.niscBackup.jobs.listBackup({}))).toBe("SERVICE_UNAVAILABLE");
			expect(await codeOf(owner.niscBackup.system.getMasterEncryptionKey())).toBe("SERVICE_UNAVAILABLE");
			expect(await codeOf(as(ids.customerA).niscBackup.accounts.list({}))).toBe("SERVICE_UNAVAILABLE");
			expect(await codeOf(as(ids.customerA).customerBackups.listForSubscription({ siteId: siteA }))).toBe("SERVICE_UNAVAILABLE");
			expect(await codeOf(as(null).niscBackup.jobs.listBackup({}))).toBe("UNAUTHORIZED");
			process.env.NPANEL_NISC_BACKUP_ENABLED = "1";
			expect(await codeOf(owner.niscBackup.jobs.listBackup({}))).toBe("SERVICE_UNAVAILABLE");
			expect(upstreamCount()).toBe(0);
		});
	});

	describe("JetBackup deny-by-default", () => {
		const privileged = (caller: Caller) => [
			caller.niscBackup.jobs.listBackup({}),
			caller.niscBackup.accounts.list({}),
			caller.niscBackup.system.getMasterEncryptionKey(),
			caller.niscBackup.system.factoryReset(),
			caller.niscBackup.system.exitDisasterRecovery(),
			caller.niscBackup.destinations.delete({ _id: "dest-1" } as never),
			caller.niscBackup.jobs.deleteBackup({ _id: "job-1" } as never),
			caller.niscBackup.accounts.deleteSnapshots({ _id: "acct-1" } as never),
			caller.niscBackup.backups.addQueueItems({ items: [{ parent_id: "snap-1", type: 2 }] }),
			caller.niscBackup.downloads.get({ _id: "dl-1" }),
		];

		test("unauthenticated callers get UNAUTHORIZED", async () => {
			for (const call of privileged(as(null))) expect(await codeOf(call)).toBe("UNAUTHORIZED");
			expect(upstreamCount()).toBe(0);
		});

		test("customers, other tenants, restricted staff and unlisted super admins get FORBIDDEN", async () => {
			const callers = [
				as(ids.customerA),
				as(ids.customerB),
				as(ids.staff, "AGENCY_USER"),
				as(ids.superAdmin, "AGENCY_SUPER_ADMIN", { mfa: true }),
			];
			for (const caller of callers) {
				for (const call of privileged(caller)) expect(await codeOf(call)).toBe("FORBIDDEN");
			}
			expect(upstreamCount()).toBe(0);
		});

		test("a listed id is still refused when it is a customer, suspended, impersonated or an API key", async () => {
			const callers = [
				as(ids.listedCustomer),
				as(ids.suspendedAdmin, "AGENCY_ADMIN"),
				as(ids.infraAdmin, "AGENCY_ADMIN", { impersonatedBy: ids.superAdmin }),
				as(ids.infraAdmin, "AGENCY_ADMIN", { apiKey: true }),
			];
			for (const caller of callers) {
				expect(await codeOf(caller.niscBackup.jobs.listBackup({}))).toBe("FORBIDDEN");
			}
			expect(upstreamCount()).toBe(0);
		});

		test("an infrastructure admin can read and queue a restore but not use owner operations", async () => {
			const admin = as(ids.infraAdmin, "AGENCY_ADMIN", { mfa: true });
			expect(await codeOf(admin.niscBackup.jobs.listBackup({}))).toBe("OK");
			expect(await codeOf(admin.niscBackup.backups.addQueueItems({ items: [{ parent_id: "snap-1", type: 2 }] }))).toBe("OK");
			const before = backupCalls.length;
			for (const call of [
				admin.niscBackup.system.getMasterEncryptionKey(),
				admin.niscBackup.system.exitDisasterRecovery(),
				admin.niscBackup.destinations.delete({ _id: "dest-1" } as never),
				admin.niscBackup.destinations.manage({ action: "modify", _id: "dest-1" } as never),
				admin.niscBackup.jobs.deleteBackup({ _id: "job-1" } as never),
				admin.niscBackup.accounts.deleteSnapshots({ _id: "acct-1" } as never),
				admin.niscBackup.backups.manageLock({ _id: "snap-1", lock: 0 }),
				admin.niscBackup.plugins.install({ _id: "plugin-1" } as never),
			]) {
				expect(await codeOf(call)).toBe("FORBIDDEN");
			}
			expect(backupCalls.length).toBe(before);
		});

		test("an infrastructure owner needs a two-factor session, and factory reset never reaches JetBackup", async () => {
			expect(await codeOf(as(ids.infraOwner, "AGENCY_SUPER_ADMIN").niscBackup.system.getMasterEncryptionKey())).toBe("FORBIDDEN");
			expect(upstreamCount()).toBe(0);

			const owner = as(ids.infraOwner, "AGENCY_SUPER_ADMIN", { mfa: true });
			expect(await codeOf(owner.niscBackup.system.getMasterEncryptionKey())).toBe("OK");
			expect(backupCalls.map((call) => call.fn)).toEqual(["getMasterEncryptionKey"]);

			expect(await codeOf(owner.niscBackup.system.factoryReset())).toBe("FORBIDDEN");
			expect(backupCalls.some((call) => call.fn === "factoryReset")).toBe(false);
		});

		test("the JetBackup client itself refuses factoryReset before any network or session call", async () => {
			const error = await realSendNiscBackupRequest!("factoryReset").catch((caught: unknown) => caught);
			expect(error).toBeInstanceOf(Error);
			expect(String((error as Error).message)).toContain("disabled");
		});
	});

	describe("customer backups are bound to one subscription", () => {
		test("the owner sees only the account whose domain is exactly the subscription domain", async () => {
			accountsReply = [
				{ _id: "acct-near", domain: `${domainA}.evil.test`, username: domainA.split(".")[0] },
				{ _id: "acct-own", domain: domainA, username: "cust-a" },
			];
			backupsReply = [
				{ _id: "snap-own", parent_id: "snap-own", account_id: "acct-own", created: 1_700_000_000, size: 1024, backup_contains: 511 },
				{ _id: "snap-other", parent_id: "snap-other", account_id: "acct-near", created: 1_700_000_100, size: 2048, backup_contains: 511 },
			];
			const result = await as(ids.customerA).customerBackups.listForSubscription({ siteId: siteA });
			expect(result.found).toBe(true);
			expect(result.backups.map((row) => row.id)).toEqual(["snap-own"]);
			const listCall = backupCalls.find((call) => call.fn === "listBackups");
			expect(listCall?.params.account_id).toBe("acct-own");
		});

		test("a near-miss account name is not treated as a match", async () => {
			accountsReply = [{ _id: "acct-near", domain: `www2.${domainA}`, username: domainA.split(".")[0] }];
			const result = await as(ids.customerA).customerBackups.listForSubscription({ siteId: siteA });
			expect(result.found).toBe(false);
			expect(backupCalls.some((call) => call.fn === "listBackups")).toBe(false);
		});

		test("another customer is refused before Plesk or JetBackup is asked", async () => {
			expect(await codeOf(as(ids.customerB).customerBackups.listForSubscription({ siteId: siteA }))).toBe("FORBIDDEN");
			expect(await codeOf(as(null).customerBackups.listForSubscription({ siteId: siteA }))).toBe("UNAUTHORIZED");
			expect(upstreamCount()).toBe(0);
		});
	});

	describe("plesk.databasesAssign.assign", () => {
		test("a customer can move a database between two of their own subscriptions", async () => {
			const result = await codeOf(as(ids.customerA).plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteA2 }));
			expect(result).toBe("OK");
			expect(pleskXmlCalls.some((xml) => xml.includes("<assign-to-subscription>"))).toBe(true);
		});

		test("another customer cannot move it, and Plesk is never asked", async () => {
			expect(await codeOf(as(ids.customerB).plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteB }))).toBe("FORBIDDEN");
			expect(await codeOf(as(null).plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteB }))).toBe("UNAUTHORIZED");
			expect(upstreamCount()).toBe(0);
		});

		test("a customer cannot push their database into another customer's subscription", async () => {
			expect(await codeOf(as(ids.customerA).plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteB }))).toBe("FORBIDDEN");
			expect(upstreamCount()).toBe(0);
		});

		test("cross-customer moves need an infrastructure admin, not just staff", async () => {
			expect(await codeOf(as(ids.superAdmin, "AGENCY_SUPER_ADMIN").plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteB }))).toBe("FORBIDDEN");
			expect(upstreamCount()).toBe(0);
			expect(await codeOf(as(ids.infraAdmin, "AGENCY_ADMIN").plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteB }))).toBe("OK");
		});

		test("a database that is not on the named source subscription is not moved", async () => {
			databaseWebspace = siteB;
			expect(await codeOf(as(ids.customerA).plesk.databasesAssign.assign({ sourceSiteId: siteA, databaseId: 55, targetWebspaceId: siteA2 }))).toBe("NOT_FOUND");
			expect(pleskXmlCalls.some((xml) => xml.includes("<assign-to-subscription>"))).toBe(false);
		});
	});

	describe("Plesk diagnostics and server-wide reads", () => {
		test("health checks are refused for customers, staff and unlisted super admins", async () => {
			for (const caller of [as(null), as(ids.customerA), as(ids.staff, "AGENCY_USER"), as(ids.superAdmin, "AGENCY_SUPER_ADMIN")]) {
				expect(["UNAUTHORIZED", "FORBIDDEN"]).toContain(await codeOf(caller.plesk.healthCheck.testAll()));
			}
			expect(upstreamCount()).toBe(0);
			expect(await codeOf(as(ids.infraAdmin, "AGENCY_ADMIN").plesk.healthCheck.testAll())).toBe("OK");
		});

		test("service plans are staff only", async () => {
			expect(await codeOf(as(ids.customerA).plesk.servicePlans.getAll())).toBe("FORBIDDEN");
			expect(upstreamCount()).toBe(0);
		});

		test("WordPress security measures cannot target another customer's installation", async () => {
			const call = as(ids.customerA).plesk.wpFeatures.resolveSecurityMeasure({
				installationsIds: [foreignInstallation],
				securityMeasures: ["block_xmlrpc"],
			});
			expect(await codeOf(call)).toBe("FORBIDDEN");
			expect(pleskRestCalls.some((endpoint) => endpoint.includes("security-measures"))).toBe(false);
		});

		test("customers cannot refresh the server licence or call site actions without a target", async () => {
			expect(await codeOf(as(ids.customerA).plesk.wpFeatures.refreshLicenseInfo())).toBe("FORBIDDEN");
			expect(await codeOf(as(ids.customerA).plesk.wpFeatures.getLicenseInfo())).toBe("FORBIDDEN");
			expect(upstreamCount()).toBe(0);
		});
	});
});
