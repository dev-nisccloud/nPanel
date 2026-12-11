/**
 * Diagnostic and backup HTTP routes refuse callers who are not infrastructure administrators
 * before doing any network call. Against a local Postgres only.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://it_runner:...@127.0.0.1:55432/clean_dev \
 *     bun test src/api/infra-http-auth.integration.test.ts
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
		PLESK_XML_ENDPOINT: "https://plesk.example.invalid/enterprise/control/agent.php",
		PLESK_REST_ENDPOINT: "https://plesk.example.invalid/api/modules/wp-toolkit",
		PLESK_PUBLIC_HOSTNAME: "plesk.example.invalid",
		VITE_PUBLIC_PLESK_HOST: "plesk.example.invalid",
		PLESK_SECRET_KEY: "test-not-a-real-key",
		KENIC_EPP_HOST: "epp.example.invalid",
		NPANEL_NISC_BACKUP_ENABLED: "false",
		NPANEL_INFRA_ADMIN_USER_IDS: "",
		NPANEL_INFRA_OWNER_USER_IDS: "",
	});
}

const realFetch = globalThis.fetch;
const outbound: string[] = [];

describe.skipIf(!enabled)("infrastructure HTTP routes", () => {
	beforeAll(() => {
		globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
			const target = String(input instanceof Request ? input.url : input);
			if (!target.startsWith("http://localhost")) outbound.push(target);
			return realFetch(input, init);
		}) as typeof fetch;
	});

	afterAll(() => {
		globalThis.fetch = realFetch;
	});

	test("anonymous callers get 401 and nothing is contacted", async () => {
		const { Hono } = await import("hono");
		const { handleTestPleskConnection } = await import("./test-plesk-connection");
		const { handleTestKenicConnection } = await import("./test-kenic-connection");
		const { handlePleskHealthCheck } = await import("./plesk-health-check");
		const { handleNiscBackupHealthCheck } = await import("./nisc-backup-health-check");
		const app = new Hono();
		app.get("/api/plesk/test-connection", handleTestPleskConnection);
		app.get("/api/kenic/test-connection", handleTestKenicConnection);
		app.get("/api/plesk/health-check", handlePleskHealthCheck);
		app.get("/api/nisc-backup/health-check", handleNiscBackupHealthCheck);

		for (const path of [
			"/api/plesk/test-connection",
			"/api/kenic/test-connection",
			"/api/plesk/health-check",
			"/api/nisc-backup/health-check",
		]) {
			const response = await app.request(`http://localhost:3000${path}`);
			expect({ path, status: response.status }).toEqual({ path, status: 401 });
			const body = await response.text();
			expect(body).not.toContain("PLESK_");
			expect(body).not.toContain("KENIC_");
		}
		expect(outbound).toEqual([]);
	}, 60_000);
});
