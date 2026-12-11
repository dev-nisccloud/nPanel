/**
 * With two-step on, a session must have a verified MFA row. A session with no row
 * (e.g. the row write failed, or the session came from another sign-in path) is not verified.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:localtest@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/mfa-context.integration.test.ts
 */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";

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
		DB_POOL_MAX: "2",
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

describe.skipIf(!enabled)("resolveMfaContextState", () => {
	const mfaUserId = `it-mfa-on-${crypto.randomUUID()}`;
	const plainUserId = `it-mfa-off-${crypto.randomUUID()}`;
	const noRowSession = `it-mfa-norow-${crypto.randomUUID()}`;
	const pendingSession = `it-mfa-pending-${crypto.randomUUID()}`;
	const verifiedSession = `it-mfa-verified-${crypto.randomUUID()}`;

	let resolveMfaContextState: typeof import("./mfa-context").resolveMfaContextState;
	let cleanup: () => Promise<void> = async () => {};

	beforeAll(async () => {
		({ resolveMfaContextState } = await import("./mfa-context"));
		const { db, inArray } = await import("@npanel/db");
		const { user } = await import("@npanel/db/schema/auth");
		const { userMfaSession, userMfaSettings } = await import("@npanel/db/schema/auth-extras");
		const now = new Date();

		await db.insert(user).values([
			{ id: mfaUserId, name: "IT mfa on", email: `${mfaUserId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
			{ id: plainUserId, name: "IT mfa off", email: `${plainUserId}@example.invalid`, role: "CUSTOMER", createdAt: now, updatedAt: now },
		]);
		await db.insert(userMfaSettings).values({ id: `it-mfa-settings-${crypto.randomUUID()}`, userId: mfaUserId, emailOtpEnabled: true });
		await db.insert(userMfaSession).values([
			{ id: `it-mfa-row-${crypto.randomUUID()}`, userId: mfaUserId, sessionId: pendingSession, verifiedAt: null },
			{ id: `it-mfa-row-${crypto.randomUUID()}`, userId: mfaUserId, sessionId: verifiedSession, verifiedAt: now },
		]);

		cleanup = async () => {
			await db.delete(user).where(inArray(user.id, [mfaUserId, plainUserId]));
		};
	});

	afterAll(async () => {
		await cleanup();
	});

	test("two-step on and no MFA row: not verified", async () => {
		expect(await resolveMfaContextState(mfaUserId, noRowSession)).toEqual({ mfaRequired: true, mfaVerified: false });
	});

	test("two-step on and the row is still pending: not verified", async () => {
		expect(await resolveMfaContextState(mfaUserId, pendingSession)).toEqual({ mfaRequired: true, mfaVerified: false });
	});

	test("two-step on and the row is verified: verified", async () => {
		expect(await resolveMfaContextState(mfaUserId, verifiedSession)).toEqual({ mfaRequired: true, mfaVerified: true });
	});

	test("two-step off: nothing required", async () => {
		expect(await resolveMfaContextState(plainUserId, noRowSession)).toEqual({ mfaRequired: false, mfaVerified: true });
	});
});
