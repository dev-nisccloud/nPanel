/**
 * Suspending an account deletes its sessions. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:pw@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/revoke-inactive-sessions.integration.test.ts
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

describe.skipIf(!enabled)("revoke sessions when an account is not active", () => {
	let db: typeof import("@npanel/db").db;
	let eq: typeof import("@npanel/db").eq;
	let user: typeof import("@npanel/db/schema/auth").user;
	let session: typeof import("@npanel/db/schema/auth").session;
	let revoke: typeof import("./revoke-inactive-sessions").revokeSessionsIfAccountInactive;
	const userId = `it-revoke-${crypto.randomUUID()}`;
	const sessionId = `it-session-${crypto.randomUUID()}`;

	beforeAll(async () => {
		({ db, eq } = await import("@npanel/db"));
		({ user, session } = await import("@npanel/db/schema/auth"));
		({ revokeSessionsIfAccountInactive: revoke } = await import("./revoke-inactive-sessions"));
		const now = new Date();
		await db.insert(user).values({
			id: userId,
			name: "IT revoke",
			email: `${userId}@example.invalid`,
			createdAt: now,
			updatedAt: now,
		});
		await db.insert(session).values({
			id: sessionId,
			expiresAt: new Date(now.getTime() + 60_000),
			token: `tok-${sessionId}`,
			userId,
			createdAt: now,
			updatedAt: now,
		});
	});

	afterAll(async () => {
		await db.delete(session).where(eq(session.userId, userId));
		await db.delete(user).where(eq(user.id, userId));
	});

	test("an active account keeps its session", async () => {
		const removed = await revoke(db, userId, "ACTIVE");
		expect(removed).toEqual([]);
		const rows = await db.select({ id: session.id }).from(session).where(eq(session.id, sessionId));
		expect(rows).toHaveLength(1);
	});

	test("a suspended account loses its session", async () => {
		const removed = await revoke(db, userId, "SUSPENDED");
		expect(removed).toEqual([sessionId]);
		const rows = await db.select({ id: session.id }).from(session).where(eq(session.userId, userId));
		expect(rows).toHaveLength(0);
	});
});
