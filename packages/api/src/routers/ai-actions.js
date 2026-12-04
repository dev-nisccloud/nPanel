import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray } from "@npanel/db";
import { db } from "@npanel/db";
import { aiAction, aiActionEvent, aiActionPolicy, aiActionPolicyEvent, niscEmCampaign } from "@npanel/db/schema";
import { user as userTable } from "@npanel/db/schema/auth";
import { team as teamTable } from "@npanel/db/schema/teams";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { AI_ACTION_IN_FLIGHT_STATUSES, AI_POLICY_SELECTABLE_MODES, MAX_APPROVAL_TTL_HOURS, } from "../lib/ai-action-rules";
import { AI_ACTION_REGISTRY } from "../lib/ai-action-registry";
import { AiActionError, approveAction, cancelAction, executeAction, expireDueActions, loadAction, proposeCampaignSend, rejectAction, syncOutreachAction, } from "../lib/ai-action-service";
import { computeCampaignScope, getSendingAllowance, loadActionPolicy, OUTREACH_SEND_ACTION, } from "../lib/outreach-send-guard";
import { assertTeamPermission, isAgencyUserRole, loadTeamPermissionContext, } from "../lib/team-permissions/assert";
function toTrpc(err) {
    if (err instanceof AiActionError)
        throw new TRPCError({ code: err.code, message: err.message });
    throw err;
}
/** Approving, running and policy changes need a signed-in person, never an API key. */
function isStaff(ctx) {
    return isAgencyUserRole(ctx.session.user.role ?? undefined);
}
function assertInteractive(ctx) {
    if (ctx.apiKey) {
        throw new TRPCError({ code: "FORBIDDEN", message: "API keys cannot approve, run or change policy." });
    }
}
async function teamBySlug(teamSlug) {
    const found = await db.query.team.findFirst({
        where: eq(teamTable.slug, teamSlug),
        columns: { id: true },
    });
    if (!found)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    return found.id;
}
/** Membership plus campaign write permission. A non-member gets NOT_FOUND so ids are not probed. */
async function assertCanManage(ctx, teamId) {
    const role = ctx.session.user.role ?? undefined;
    if (!isAgencyUserRole(role)) {
        const membership = await loadTeamPermissionContext({ teamId, userId: ctx.session.user.id });
        if (!membership)
            throw new TRPCError({ code: "NOT_FOUND", message: "Action not found." });
    }
    await assertTeamPermission({
        teamId,
        userId: ctx.session.user.id,
        userRole: role,
        key: "email_marketing.campaigns",
        access: "write",
    });
}
/** Only the organisation owner (or agency admins) may change policy. */
async function assertCanSetPolicy(ctx, teamId) {
    const role = ctx.session.user.role ?? "";
    if (role === "AGENCY_ADMIN" || role === "AGENCY_SUPER_ADMIN")
        return;
    const membership = await loadTeamPermissionContext({ teamId, userId: ctx.session.user.id });
    if (!membership)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    if (!membership.isOwner) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the organization owner can change approval policy." });
    }
}
async function actionForCaller(ctx, id) {
    const row = await loadAction(id).catch(toTrpc);
    await assertCanManage(ctx, row.teamId);
    return row;
}
async function describe(rows) {
    const userIds = [
        ...new Set(rows.flatMap((r) => [r.requestedById, r.approvedById, r.executedById, r.cancelledById]).filter(Boolean)),
    ];
    const users = userIds.length
        ? await db
            .select({ id: userTable.id, name: userTable.name, email: userTable.email })
            .from(userTable)
            .where(inArray(userTable.id, userIds))
        : [];
    const byId = new Map(users.map((u) => [u.id, { name: u.name, email: u.email }]));
    const campaignIds = rows.map((r) => r.subjectId).filter(Boolean);
    const campaigns = campaignIds.length
        ? await db
            .select({
            id: niscEmCampaign.id,
            name: niscEmCampaign.name,
            status: niscEmCampaign.status,
            scheduledAt: niscEmCampaign.scheduledAt,
            fromEmail: niscEmCampaign.fromEmail,
        })
            .from(niscEmCampaign)
            .where(inArray(niscEmCampaign.id, campaignIds))
        : [];
    const campaignById = new Map(campaigns.map((c) => [c.id, c]));
    return Promise.all(rows.map(async (r) => {
        let scopeChanged = false;
        if ((r.status === "awaiting_approval" || r.status === "approved") && r.subjectId) {
            const current = await computeCampaignScope(r.subjectId);
            scopeChanged = !current || current.hash !== r.scopeHash;
        }
        return {
            ...r,
            requestedBy: r.requestedById ? byId.get(r.requestedById) ?? null : null,
            approvedBy: r.approvedById ? byId.get(r.approvedById) ?? null : null,
            executedBy: r.executedById ? byId.get(r.executedById) ?? null : null,
            cancelledBy: r.cancelledById ? byId.get(r.cancelledById) ?? null : null,
            campaign: r.subjectId ? campaignById.get(r.subjectId) ?? null : null,
            scopeChanged,
        };
    }));
}
const policyInput = z.object({
    teamSlug: z.string().min(1),
    mode: z.enum(AI_POLICY_SELECTABLE_MODES),
    maxPerDay: z.number().int().min(1).max(1000).nullable(),
    maxRecipientsPerAction: z.number().int().min(1).max(10_000_000).nullable(),
    approvalTtlHours: z.number().int().min(1).max(MAX_APPROVAL_TTL_HOURS).nullable(),
});
export const aiActionsRouter = router({
    list: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanManage(ctx, teamId);
        await expireDueActions(teamId);
        const inFlight = await db
            .select()
            .from(aiAction)
            .where(and(eq(aiAction.teamId, teamId), inArray(aiAction.status, [...AI_ACTION_IN_FLIGHT_STATUSES])));
        for (const row of inFlight)
            await syncOutreachAction(row);
        const rows = await db
            .select()
            .from(aiAction)
            .where(eq(aiAction.teamId, teamId))
            .orderBy(desc(aiAction.createdAt))
            .limit(50);
        const policy = await loadActionPolicy(teamId, OUTREACH_SEND_ACTION);
        const allowance = await getSendingAllowance(teamId, null);
        return { actions: await describe(rows), policy, allowance };
    }),
    events: protectedProcedure
        .input(z.object({ id: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const row = await actionForCaller(ctx, input.id);
        return db
            .select()
            .from(aiActionEvent)
            .where(eq(aiActionEvent.actionId, row.id))
            .orderBy(aiActionEvent.createdAt);
    }),
    registry: protectedProcedure.query(() => Object.values(AI_ACTION_REGISTRY).map((d) => ({
        type: d.type,
        label: d.label,
        operational: d.operational,
        risk: d.risk,
        approval: d.approval,
        costUnit: d.costUnit,
        cancellation: d.cancellation,
        rollback: d.rollback,
    }))),
    proposeCampaignSend: protectedProcedure
        .input(z.object({
        teamSlug: z.string().min(1),
        campaignId: z.string().min(1),
        idempotencyKey: z.string().min(8).max(128).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanManage(ctx, teamId);
        const row = await proposeCampaignSend({
            teamId,
            campaignId: input.campaignId,
            actor: { kind: "user", userId: ctx.session.user.id },
            requestedVia: ctx.apiKey ? "api_key" : "user",
            idempotencyKey: input.idempotencyKey ?? null,
        }).catch(toTrpc);
        return { id: row.id, status: row.status };
    }),
    approve: protectedProcedure
        .input(z.object({ id: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        assertInteractive(ctx);
        const row = await actionForCaller(ctx, input.id);
        const updated = await approveAction({ id: row.id, approverId: ctx.session.user.id, asStaff: isStaff(ctx) }).catch(toTrpc);
        return { id: updated.id, status: updated.status };
    }),
    reject: protectedProcedure
        .input(z.object({ id: z.string().min(1), reason: z.string().max(500).optional() }))
        .mutation(async ({ ctx, input }) => {
        assertInteractive(ctx);
        const row = await actionForCaller(ctx, input.id);
        const updated = await rejectAction({ id: row.id, userId: ctx.session.user.id, reason: input.reason, asStaff: isStaff(ctx) }).catch(toTrpc);
        return { id: updated.id, status: updated.status };
    }),
    cancel: protectedProcedure
        .input(z.object({ id: z.string().min(1), reason: z.string().max(500).optional() }))
        .mutation(async ({ ctx, input }) => {
        const row = await actionForCaller(ctx, input.id);
        const updated = await cancelAction({ id: row.id, userId: ctx.session.user.id, reason: input.reason, asStaff: isStaff(ctx) }).catch(toTrpc);
        return { id: updated.id, status: updated.status };
    }),
    execute: protectedProcedure
        .input(z.object({ id: z.string().min(1), sendNow: z.boolean().default(true) }))
        .mutation(async ({ ctx, input }) => {
        assertInteractive(ctx);
        const row = await actionForCaller(ctx, input.id);
        const updated = await executeAction({
            id: row.id,
            executorId: ctx.session.user.id,
            sendNow: input.sendNow,
            asStaff: isStaff(ctx),
        }).catch(toTrpc);
        return { id: updated.id, status: updated.status, failureReason: updated.failureReason };
    }),
    getPolicy: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanManage(ctx, teamId);
        const policy = await loadActionPolicy(teamId, OUTREACH_SEND_ACTION);
        let canEdit = true;
        try {
            await assertCanSetPolicy(ctx, teamId);
        }
        catch {
            canEdit = false;
        }
        return { ...policy, canEdit, selectableModes: AI_POLICY_SELECTABLE_MODES };
    }),
    setPolicy: protectedProcedure.input(policyInput).mutation(async ({ ctx, input }) => {
        assertInteractive(ctx);
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanSetPolicy(ctx, teamId);
        const before = await loadActionPolicy(teamId, OUTREACH_SEND_ACTION);
        const now = new Date();
        const after = {
            mode: input.mode,
            maxPerDay: input.maxPerDay,
            maxRecipientsPerAction: input.maxRecipientsPerAction,
            approvalTtlHours: input.approvalTtlHours,
        };
        await db.transaction(async (tx) => {
            await tx
                .insert(aiActionPolicy)
                .values({
                id: randomUUID(),
                teamId,
                actionType: OUTREACH_SEND_ACTION,
                ...after,
                updatedById: ctx.session.user.id,
                createdAt: now,
                updatedAt: now,
            })
                .onConflictDoUpdate({
                target: [aiActionPolicy.teamId, aiActionPolicy.actionType],
                set: { ...after, updatedById: ctx.session.user.id, updatedAt: now },
            });
            await tx.insert(aiActionPolicyEvent).values({
                id: randomUUID(),
                teamId,
                actionType: OUTREACH_SEND_ACTION,
                actorId: ctx.session.user.id,
                before: before.stored ? before : null,
                after,
                createdAt: now,
            });
        });
        return loadActionPolicy(teamId, OUTREACH_SEND_ACTION);
    }),
});
