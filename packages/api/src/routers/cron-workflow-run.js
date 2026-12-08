import { TRPCError } from "@trpc/server";
import * as crypto from "crypto";
import { and, desc, eq, inArray, or } from "@npanel/db";
import { db } from "@npanel/db";
import { cronWorkflowEdgeSnapshot, cronWorkflowRun, cronWorkflowRunInvoice, } from "@npanel/db/schema/cron-workflow-runs";
import { teamMember } from "@npanel/db/schema/teams";
import { z } from "zod";
import { getRedisClient } from "../lib/redis";
import { protectedProcedure, router } from "../trpc";
const RUN_STATUSES = ["running", "paused", "completed", "failed", "cancelled"];
const PLATFORMS = ["meta", "google", "linkedin"];
const cacheKey = (runId) => `cronflow:run:${runId}`;
const CACHE_TTL_SEC = 900;
const jobKeySchema = z.string().min(1).max(128);
const runStatusSchema = z.enum(RUN_STATUSES);
function defaultRunName(jobKey) {
    const label = jobKey === "media-buying-eom-total-spend-invoices"
        ? "Media Buying"
        : jobKey.replace(/-/g, " ");
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    return `Untitled workflow run (${label} – ${dd}-${mm}-${yyyy} ${hh}:${min})`;
}
const isAgencyUserRole = (role) => ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"].includes(role ?? "");
function readCachedRun(raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object")
        return null;
    const row = parsed;
    if (typeof row.id !== "string" ||
        typeof row.jobKey !== "string" ||
        typeof row.name !== "string" ||
        typeof row.status !== "string" ||
        typeof row.createdById !== "string") {
        return null;
    }
    const invoices = Array.isArray(row.invoices)
        ? row.invoices.flatMap((item) => {
            if (!item || typeof item !== "object")
                return [];
            const invoice = item;
            if (typeof invoice.platform !== "string" || typeof invoice.invoiceId !== "string")
                return [];
            return [{ platform: invoice.platform, invoiceId: invoice.invoiceId }];
        })
        : [];
    return {
        id: row.id,
        jobKey: row.jobKey,
        name: row.name,
        status: row.status,
        version: typeof row.version === "number" ? row.version : 1,
        graphStateJson: row.graphStateJson ?? null,
        lastError: typeof row.lastError === "string" ? row.lastError : null,
        teamId: typeof row.teamId === "string" ? row.teamId : null,
        createdAt: typeof row.createdAt === "string" ? row.createdAt : "",
        updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : "",
        createdById: row.createdById,
        invoices,
    };
}
const isAgencySuperAdminRole = (role) => role === "AGENCY_SUPER_ADMIN";
async function getMemberTeamIds(userId) {
    const rows = await db
        .select({ teamId: teamMember.teamId })
        .from(teamMember)
        .where(eq(teamMember.userId, userId));
    return rows.map((row) => row.teamId);
}
async function buildRunReadScope(userId, role) {
    if (isAgencyUserRole(role))
        return undefined;
    const memberTeamIds = await getMemberTeamIds(userId);
    const scopes = [eq(cronWorkflowRun.createdById, userId)];
    if (memberTeamIds.length > 0) {
        scopes.push(inArray(cronWorkflowRun.teamId, memberTeamIds));
    }
    return scopes.length === 1 ? scopes[0] : or(...scopes);
}
async function canReadRun(run, userId, role) {
    if (isAgencyUserRole(role))
        return true;
    if (run.createdById === userId)
        return true;
    if (!run.teamId)
        return false;
    const [membership] = await db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(and(eq(teamMember.teamId, run.teamId), eq(teamMember.userId, userId)))
        .limit(1);
    return Boolean(membership);
}
function canMutateRun(run, userId, role) {
    if (isAgencySuperAdminRole(role))
        return true;
    return run.createdById === userId;
}
async function invalidateRunCache(runId) {
    const redis = getRedisClient();
    if (!redis)
        return;
    try {
        await redis.del(cacheKey(runId));
    }
    catch {
        /* ignore */
    }
}
export const cronWorkflowRunRouter = router({
    list: protectedProcedure
        .input(z
        .object({
        jobKey: jobKeySchema.optional(),
        limit: z.number().min(1).max(100).optional().default(50),
    })
        .optional()
        .default({ limit: 50 }))
        .query(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const readScope = await buildRunReadScope(userId, userRole);
        const whereParts = [];
        if (readScope)
            whereParts.push(readScope);
        if (input.jobKey != null)
            whereParts.push(eq(cronWorkflowRun.jobKey, input.jobKey));
        const where = whereParts.length === 0 ? undefined : whereParts.length === 1 ? whereParts[0] : and(...whereParts);
        const rows = await db
            .select({
            id: cronWorkflowRun.id,
            jobKey: cronWorkflowRun.jobKey,
            name: cronWorkflowRun.name,
            status: cronWorkflowRun.status,
            version: cronWorkflowRun.version,
            createdAt: cronWorkflowRun.createdAt,
            updatedAt: cronWorkflowRun.updatedAt,
        })
            .from(cronWorkflowRun)
            .where(where)
            .orderBy(desc(cronWorkflowRun.updatedAt))
            .limit(input.limit ?? 50);
        return { runs: rows };
    }),
    create: protectedProcedure
        .input(z.object({
        jobKey: jobKeySchema,
        name: z.string().min(1).max(512).optional(),
        teamId: z.string().min(1).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const id = crypto.randomUUID();
        const name = input.name?.trim() || defaultRunName(input.jobKey);
        const now = new Date();
        if (input.teamId && !isAgencyUserRole(userRole)) {
            const [membership] = await db
                .select({ id: teamMember.id })
                .from(teamMember)
                .where(and(eq(teamMember.teamId, input.teamId), eq(teamMember.userId, userId)))
                .limit(1);
            if (!membership) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team.",
                });
            }
        }
        await db.insert(cronWorkflowRun).values({
            id,
            jobKey: input.jobKey,
            name,
            status: "running",
            graphStateJson: null,
            version: 1,
            lastError: null,
            createdById: userId,
            teamId: input.teamId ?? null,
            createdAt: now,
            updatedAt: now,
        });
        return { id, name, version: 1 };
    }),
    getById: protectedProcedure
        .input(z.object({ id: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const redis = getRedisClient();
        if (redis) {
            try {
                const raw = await redis.get(cacheKey(input.id));
                const cached = typeof raw === "string" ? readCachedRun(raw) : null;
                if (cached &&
                    (isAgencyUserRole(userRole) || cached.createdById === userId)) {
                    return cached;
                }
            }
            catch {
                /* miss */
            }
        }
        const rows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.id))
            .limit(1);
        const row = rows[0] ?? null;
        if (!row) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Workflow run not found." });
        }
        if (!(await canReadRun(row, userId, userRole))) {
            throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this workflow run." });
        }
        const invoices = await db
            .select({
            platform: cronWorkflowRunInvoice.platform,
            invoiceId: cronWorkflowRunInvoice.invoiceId,
        })
            .from(cronWorkflowRunInvoice)
            .where(eq(cronWorkflowRunInvoice.runId, row.id));
        const payload = {
            id: row.id,
            jobKey: row.jobKey,
            name: row.name,
            status: row.status,
            version: row.version,
            graphStateJson: row.graphStateJson ?? null,
            lastError: row.lastError ?? null,
            teamId: row.teamId ?? null,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            createdById: row.createdById,
            invoices,
        };
        if (redis) {
            try {
                await redis.setex(cacheKey(input.id), CACHE_TTL_SEC, JSON.stringify(payload));
            }
            catch {
                /* ignore */
            }
        }
        return payload;
    }),
    patch: protectedProcedure
        .input(z.object({
        id: z.string().min(1),
        name: z.string().min(1).max(512).optional(),
        status: runStatusSchema.optional(),
        lastError: z.string().max(4000).nullable().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const rows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.id))
            .limit(1);
        const row = rows[0] ?? null;
        if (!row) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Workflow run not found." });
        }
        if (!canMutateRun(row, userId, userRole)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Only the run creator can modify this workflow run." });
        }
        const patch = {
            updatedAt: new Date(),
        };
        if (input.name !== undefined)
            patch.name = input.name.trim();
        if (input.status !== undefined)
            patch.status = input.status;
        if (input.lastError !== undefined)
            patch.lastError = input.lastError;
        await db.update(cronWorkflowRun).set(patch).where(eq(cronWorkflowRun.id, input.id));
        await invalidateRunCache(input.id);
        const nextRows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.id))
            .limit(1);
        const next = nextRows[0] ?? null;
        return {
            id: input.id,
            name: next.name,
            status: next.status,
            version: next.version,
            updatedAt: next.updatedAt,
        };
    }),
    saveGraph: protectedProcedure
        .input(z.object({
        id: z.string().min(1),
        version: z.number().int().min(1),
        graphStateJson: z.record(z.string(), z.unknown()),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const rows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.id))
            .limit(1);
        const row = rows[0] ?? null;
        if (!row) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Workflow run not found." });
        }
        if (!canMutateRun(row, userId, userRole)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Only the run creator can modify this workflow run." });
        }
        if (row.version !== input.version) {
            throw new TRPCError({
                code: "CONFLICT",
                message: "This run was updated elsewhere. Reload and try again.",
            });
        }
        const nextVersion = row.version + 1;
        await db
            .update(cronWorkflowRun)
            .set({
            graphStateJson: input.graphStateJson,
            version: nextVersion,
            updatedAt: new Date(),
        })
            .where(eq(cronWorkflowRun.id, input.id));
        await invalidateRunCache(input.id);
        return { version: nextVersion };
    }),
    recordEdgeSnapshot: protectedProcedure
        .input(z.object({
        runId: z.string().min(1),
        edgeId: z.string().min(1).max(512),
        sourceNodeId: z.string().min(1).max(256),
        targetNodeId: z.string().min(1).max(256),
        payload: z.record(z.string(), z.unknown()),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const rows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.runId))
            .limit(1);
        const row = rows[0] ?? null;
        if (!row) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Workflow run not found." });
        }
        if (!canMutateRun(row, userId, userRole)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Only the run creator can modify this workflow run." });
        }
        const existingRows = await db
            .select({ id: cronWorkflowEdgeSnapshot.id })
            .from(cronWorkflowEdgeSnapshot)
            .where(and(eq(cronWorkflowEdgeSnapshot.runId, input.runId), eq(cronWorkflowEdgeSnapshot.edgeId, input.edgeId)))
            .limit(1);
        if (existingRows[0]) {
            return { ok: true, skipped: true };
        }
        await db.insert(cronWorkflowEdgeSnapshot).values({
            id: crypto.randomUUID(),
            runId: input.runId,
            edgeId: input.edgeId,
            sourceNodeId: input.sourceNodeId,
            targetNodeId: input.targetNodeId,
            payloadJson: input.payload,
            capturedAt: new Date(),
        });
        return { ok: true, skipped: false };
    }),
    linkInvoice: protectedProcedure
        .input(z.object({
        runId: z.string().min(1),
        platform: z.enum(PLATFORMS),
        invoiceId: z.string().min(1),
    }))
        .mutation(async ({ ctx, input }) => {
        const userId = ctx.session.user.id;
        const userRole = ctx.session.user.role;
        const rows = await db
            .select()
            .from(cronWorkflowRun)
            .where(eq(cronWorkflowRun.id, input.runId))
            .limit(1);
        const row = rows[0] ?? null;
        if (!row) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Workflow run not found." });
        }
        if (!canMutateRun(row, userId, userRole)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Only the run creator can modify this workflow run." });
        }
        await db.transaction(async (tx) => {
            await tx
                .delete(cronWorkflowRunInvoice)
                .where(and(eq(cronWorkflowRunInvoice.runId, input.runId), eq(cronWorkflowRunInvoice.platform, input.platform)));
            await tx.insert(cronWorkflowRunInvoice).values({
                id: crypto.randomUUID(),
                runId: input.runId,
                platform: input.platform,
                invoiceId: input.invoiceId,
                createdAt: new Date(),
            });
        });
        await invalidateRunCache(input.runId);
        return { ok: true };
    }),
});
