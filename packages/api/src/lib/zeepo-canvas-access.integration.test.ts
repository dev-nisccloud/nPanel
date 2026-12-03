/**
 * A second customer cannot read or spend against someone else's Zeepo canvas.
 * Against a local Postgres only. Does not enqueue a generation.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:localtest@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/zeepo-canvas-access.integration.test.ts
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
const canvasMod = enabled ? await import("@npanel/db/schema/zeepo-canvas") : null;
const accessMod = enabled ? await import("./zeepo-canvas-access") : null;

describe.skipIf(!enabled)("Zeepo canvas stays on the caller's project", () => {
	const db = dbMod!.db;
	const eq = dbMod!.eq;
	const user = authMod!.user;
	const team = teamsMod!.team;
	const teamMember = teamsMod!.teamMember;
	const zeepoCanvasProject = canvasMod!.zeepoCanvasProject;
	const zeepoCanvasGeneration = canvasMod!.zeepoCanvasGeneration;
	const assertCanReadZeepoProject = accessMod!.assertCanReadZeepoProject;
	const assertCanReadZeepoGeneration = accessMod!.assertCanReadZeepoGeneration;

	const ownerId = `it-canvas-owner-${crypto.randomUUID()}`;
	const mateId = `it-canvas-mate-${crypto.randomUUID()}`;
	const strangerId = `it-canvas-stranger-${crypto.randomUUID()}`;
	const teamId = `it-canvas-team-${crypto.randomUUID()}`;
	const personalId = `it-canvas-personal-${crypto.randomUUID()}`;
	const teamProjectId = `it-canvas-team-project-${crypto.randomUUID()}`;
	const generationId = `it-canvas-gen-${crypto.randomUUID()}`;

	beforeAll(async () => {
		const now = new Date();
		await db.insert(user).values([
			{ id: ownerId, name: "IT canvas owner", email: `${ownerId}@example.invalid`, createdAt: now, updatedAt: now },
			{ id: mateId, name: "IT canvas mate", email: `${mateId}@example.invalid`, createdAt: now, updatedAt: now },
			{ id: strangerId, name: "IT canvas stranger", email: `${strangerId}@example.invalid`, createdAt: now, updatedAt: now },
		]);
		await db.insert(team).values({
			id: teamId,
			name: "IT canvas team",
			slug: teamId,
			createdById: ownerId,
		});
		await db.insert(teamMember).values([
			{ id: `it-canvas-owner-row-${crypto.randomUUID()}`, teamId, userId: ownerId, role: "OWNER" },
			{ id: `it-canvas-mate-row-${crypto.randomUUID()}`, teamId, userId: mateId, role: "MEMBER" },
		]);
		await db.insert(zeepoCanvasProject).values([
			{ id: personalId, name: "Personal", userId: ownerId, teamId: null },
			{ id: teamProjectId, name: "Team", userId: ownerId, teamId },
		]);
		await db.insert(zeepoCanvasGeneration).values({
			id: generationId,
			projectId: teamProjectId,
			nodeId: "node-1",
			userId: ownerId,
			teamId,
			modelCategory: "text",
			modelId: "test/model",
			prompt: "private prompt",
			status: "COMPLETED",
		});
	});

	afterAll(async () => {
		await db.delete(zeepoCanvasProject).where(eq(zeepoCanvasProject.id, personalId));
		await db.delete(zeepoCanvasProject).where(eq(zeepoCanvasProject.id, teamProjectId));
		await db.delete(team).where(eq(team.id, teamId));
		await db.delete(user).where(eq(user.id, ownerId));
		await db.delete(user).where(eq(user.id, mateId));
		await db.delete(user).where(eq(user.id, strangerId));
	});

	test("the owner and a teammate can open the team project", async () => {
		const owner = await assertCanReadZeepoProject({
			projectId: teamProjectId,
			userId: ownerId,
			role: "CUSTOMER",
		});
		expect(owner.teamId).toBe(teamId);
		const mate = await assertCanReadZeepoProject({
			projectId: teamProjectId,
			userId: mateId,
			role: "CUSTOMER",
		});
		expect(mate.id).toBe(teamProjectId);
	});

	test("a personal project stays with its owner", async () => {
		await assertCanReadZeepoProject({
			projectId: personalId,
			userId: ownerId,
			role: "CUSTOMER",
		});
		const error = await assertCanReadZeepoProject({
			projectId: personalId,
			userId: mateId,
			role: "CUSTOMER",
		}).catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("NOT_FOUND");
	});

	test("another customer cannot open the project or its generation", async () => {
		const projectError = await assertCanReadZeepoProject({
			projectId: teamProjectId,
			userId: strangerId,
			role: "CUSTOMER",
		}).catch((caught: unknown) => caught);
		expect(projectError).toBeInstanceOf(TRPCError);
		expect((projectError as TRPCError).code).toBe("NOT_FOUND");

		const generationError = await assertCanReadZeepoGeneration({
			generationId,
			userId: strangerId,
			role: "CUSTOMER",
		}).catch((caught: unknown) => caught);
		expect(generationError).toBeInstanceOf(TRPCError);
		expect((generationError as TRPCError).code).toBe("NOT_FOUND");
	});

	test("a teammate can read the generation and HQ can open a project they do not belong to", async () => {
		const generation = await assertCanReadZeepoGeneration({
			generationId,
			userId: mateId,
			role: "CUSTOMER",
		});
		expect(generation.projectId).toBe(teamProjectId);
		const staff = await assertCanReadZeepoProject({
			projectId: personalId,
			userId: strangerId,
			role: "AGENCY_ADMIN",
		});
		expect(staff.id).toBe(personalId);
	});
});
