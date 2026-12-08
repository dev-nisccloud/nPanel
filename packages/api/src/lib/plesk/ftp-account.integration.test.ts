/**
 * FTP login is taken from the hosting account the caller can open.
 * Plesk is stubbed. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:pw@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/plesk/ftp-account.integration.test.ts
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
let pleskReply: PleskReply | null = null;

if (enabled) {
	const real = await import("./xml-client");
	mock.module("./xml-client", () => ({
		...real,
		sendPleskXmlRequest: async () => pleskReply ?? real.sendPleskXmlRequest(""),
	}));
}

const dbMod = enabled ? await import("@npanel/db") : null;
const authMod = enabled ? await import("@npanel/db/schema/auth") : null;
const teamsMod = enabled ? await import("@npanel/db/schema/teams") : null;
const productsMod = enabled ? await import("@npanel/db/schema/products") : null;
const ftpAccountMod = enabled ? await import("./ftp-account") : null;

function pleskHostingXml(login: string, password: string): string {
	return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <webspace>
    <get>
      <result>
        <status>ok</status>
        <data>
          <hosting>
            <vrt_hst>
              <property><name>ftp_login</name><value>${login}</value></property>
              <property><name>ftp_password</name><value>${password}</value></property>
            </vrt_hst>
          </hosting>
        </data>
      </result>
    </get>
  </webspace>
</packet>`;
}

describe.skipIf(!enabled)("FTP login follows the hosting account the caller can open", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const user = authMod!.user;
	const team = teamsMod!.team;
	const teamMember = teamsMod!.teamMember;
	const niscProduct = productsMod!.niscProduct;
	const niscClientSubscription = productsMod!.niscClientSubscription;
	const resolveOwnedFtpLogin = ftpAccountMod!.resolveOwnedFtpLogin;

	const ownerId = `it-ftp-owner-${crypto.randomUUID()}`;
	const strangerId = `it-ftp-stranger-${crypto.randomUUID()}`;
	const teamId = `it-ftp-team-${crypto.randomUUID()}`;
	const productId = `it-ftp-product-${crypto.randomUUID()}`;
	const subscriptionId = `it-ftp-sub-${crypto.randomUUID()}`;
	const pleskId = String(8_000_000 + Math.floor(Math.random() * 100_000));

	beforeAll(async () => {
		const now = new Date();
		await db.insert(user).values([
			{
				id: ownerId,
				name: "IT FTP owner",
				email: `${ownerId}@example.invalid`,
				createdAt: now,
				updatedAt: now,
			},
			{
				id: strangerId,
				name: "IT FTP stranger",
				email: `${strangerId}@example.invalid`,
				createdAt: now,
				updatedAt: now,
			},
		]);
		await db.insert(team).values({
			id: teamId,
			name: "IT FTP team",
			slug: teamId,
			createdById: ownerId,
		});
		await db.insert(teamMember).values({
			id: `it-ftp-member-${crypto.randomUUID()}`,
			teamId,
			userId: ownerId,
			role: "MEMBER",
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
			pleskFilterId: pleskId,
			status: "ACTIVE",
		});
	});

	afterAll(async () => {
		await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, subscriptionId));
		await db.delete(niscProduct).where(eq(niscProduct.id, productId));
		await db.delete(team).where(eq(team.id, teamId));
		await db.delete(user).where(eq(user.id, ownerId));
		await db.delete(user).where(eq(user.id, strangerId));
	});

	test("a team member gets the hosting account login, not a login from the request", async () => {
		pleskReply = {
			xml: pleskHostingXml("site-owner", "owned-secret"),
			isAuthError: false,
			isHostUnreachable: false,
		};
		const login = await resolveOwnedFtpLogin({
			pleskSubscriptionId: pleskId,
			userId: ownerId,
			role: "CUSTOMER",
		});
		expect(login).toEqual({ user: "site-owner", password: "owned-secret" });
	});

	test("another signed-in user cannot open that hosting account", async () => {
		pleskReply = {
			xml: pleskHostingXml("site-owner", "owned-secret"),
			isAuthError: false,
			isHostUnreachable: false,
		};
		const error = await resolveOwnedFtpLogin({
			pleskSubscriptionId: pleskId,
			userId: strangerId,
			role: "CUSTOMER",
		}).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
	});

	test("an agency operator can open the account by its Plesk id", async () => {
		pleskReply = {
			xml: pleskHostingXml("site-owner", "owned-secret"),
			isAuthError: false,
			isHostUnreachable: false,
		};
		const login = await resolveOwnedFtpLogin({
			pleskSubscriptionId: pleskId,
			userId: strangerId,
			role: "AGENCY_ADMIN",
		});
		expect(login.user).toBe("site-owner");
	});

	test("a missing hosting id is refused before Plesk is called", async () => {
		pleskReply = null;
		const error = await resolveOwnedFtpLogin({
			pleskSubscriptionId: "not-a-site",
			userId: ownerId,
			role: "CUSTOMER",
		}).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("BAD_REQUEST");
	});
});
