import { oneRelation } from "@npanel/db/one-relation";
/**
 * Sales workflow on top of CRM deals: the lead inbox, one deal with everything staff need to
 * act on it, the link to the customer's nPanel organisation, and Zepo assistance.
 */
import { TRPCError } from "@trpc/server";
import { and, asc, db, desc, eq, inArray, isNotNull, or, sql } from "@npanel/db";
import { crmDeal, crmNote, crmPipelineStage, crmTask, invoice, niscClientSubscription, quotation, team, user, } from "@npanel/db/schema";
import { z } from "zod";
import { businessMinutesBetween } from "../../lib/business-hours";
import { generateLeadAssist } from "../../lib/crm-lead-assist";
import { FIRST_REPLY_TASK_KIND, completeFirstReply, findNpanelTeamForEmail, } from "../../lib/crm-lead-workflow";
import { AGENCY_USER_ROLES } from "../../lib/team-permissions/assert";
import { protectedProcedure, router } from "../../trpc";
import { logUpdate } from "./lib/activity-log";
import { assertCanAccessResource, getAuthenticatedUser, throwNotFound } from "./lib/permissions";
const inboxViewSchema = z.enum(["needs_reply", "overdue", "mine", "open"]);
const OPEN_TASK = inArray(crmTask.status, ["todo", "in_progress"]);
const FIRST_REPLY = sql `${crmTask.customFields}->>'kind' = ${FIRST_REPLY_TASK_KIND}`;
function attributionOf(value) {
    const custom = fields(value);
    const attribution = custom.attribution;
    if (!attribution || typeof attribution !== "object" || !attribution.channel)
        return null;
    return attribution;
}
function fields(value) {
    return value && typeof value === "object" ? value : {};
}
async function loadDeal(id) {
    const deal = await db.query.crmDeal.findFirst({
        where: eq(crmDeal.id, id),
        with: {
            pipeline: { with: { stages: { orderBy: [asc(crmPipelineStage.displayOrder)] } } },
            stage: true,
            company: true,
            primaryContact: true,
            owner: { columns: { id: true, name: true, email: true } },
            npanelTeam: { columns: { id: true, name: true, slug: true } },
        },
    });
    if (!deal)
        throwNotFound("Deal");
    return deal;
}
export const dealWorkflowRouter = router({
    inbox: protectedProcedure
        .input(z.object({ view: inboxViewSchema.default("needs_reply") }))
        .query(async ({ ctx, input }) => {
        const me = getAuthenticatedUser(ctx);
        const now = new Date();
        const openReply = db
            .select({
            dealId: crmTask.dealId,
            taskId: sql `min(${crmTask.id})`.as("task_id"),
            dueDate: sql `min(${crmTask.dueDate})`.as("due_date"),
        })
            .from(crmTask)
            .where(and(OPEN_TASK, FIRST_REPLY, isNotNull(crmTask.dealId)))
            .groupBy(crmTask.dealId)
            .as("open_reply");
        const base = and(eq(crmDeal.isActive, true), eq(crmDeal.isClosed, false));
        const viewFilter = input.view === "needs_reply"
            ? isNotNull(openReply.dealId)
            : input.view === "overdue"
                ? and(isNotNull(openReply.dealId), sql `${openReply.dueDate} < now()`)
                : input.view === "mine"
                    ? eq(crmDeal.ownerId, me.id)
                    : undefined;
        const rowsQuery = db
            .select({
            id: crmDeal.id,
            name: crmDeal.name,
            amount: crmDeal.amount,
            currency: crmDeal.currency,
            createdAt: crmDeal.createdAt,
            customFields: crmDeal.customFields,
            npanelTeamId: crmDeal.npanelTeamId,
            ownerId: crmDeal.ownerId,
            ownerName: user.name,
            pipelineId: crmDeal.pipelineId,
            stageId: crmDeal.stageId,
            replyTaskId: openReply.taskId,
            replyDueAt: openReply.dueDate,
            contactName: sql `(select full_name from crm_contact where id = ${crmDeal.primaryContactId})`,
            companyName: sql `(select name from crm_company where id = ${crmDeal.companyId})`,
            pipelineName: sql `(select name from crm_pipeline where id = ${crmDeal.pipelineId})`,
            stageName: sql `(select name from crm_pipeline_stage where id = ${crmDeal.stageId})`,
        })
            .from(crmDeal)
            .leftJoin(openReply, eq(openReply.dealId, crmDeal.id))
            .leftJoin(user, eq(user.id, crmDeal.ownerId))
            .where(viewFilter ? and(base, viewFilter) : base)
            .orderBy(sql `${openReply.dueDate} asc nulls last`, desc(crmDeal.createdAt))
            .limit(200);
        const countsQuery = db
            .select({
            needsReply: sql `count(*) filter (where ${openReply.dealId} is not null)::int`,
            overdue: sql `count(*) filter (where ${openReply.dealId} is not null and ${openReply.dueDate} < now())::int`,
            mine: sql `count(*) filter (where ${crmDeal.ownerId} = ${me.id})::int`,
            open: sql `count(*)::int`,
        })
            .from(crmDeal)
            .leftJoin(openReply, eq(openReply.dealId, crmDeal.id))
            .where(base);
        const [rows, [counts]] = await Promise.all([rowsQuery, countsQuery]);
        return {
            counts: counts ?? { needsReply: 0, overdue: 0, mine: 0, open: 0 },
            rows: rows.map((row) => {
                const custom = fields(row.customFields);
                const due = row.replyDueAt ? new Date(row.replyDueAt) : null;
                return {
                    id: row.id,
                    name: row.name,
                    contactName: row.contactName,
                    companyName: row.companyName,
                    pipelineName: row.pipelineName,
                    stageName: row.stageName,
                    ownerId: row.ownerId,
                    ownerName: row.ownerName,
                    isMine: row.ownerId === me.id,
                    service: custom.serviceLabel ?? null,
                    budget: custom.budgetLabel ?? null,
                    amount: row.amount,
                    currency: row.currency,
                    receivedAt: row.createdAt,
                    needsReply: Boolean(row.replyTaskId),
                    replyDueAt: due,
                    overdue: Boolean(due && due < now),
                    waitingBusinessMinutes: row.replyTaskId ? businessMinutesBetween(row.createdAt, now) : null,
                    existingCustomer: Boolean(row.npanelTeamId),
                    channel: attributionOf(row.customFields)?.channel ?? null,
                };
            }),
        };
    }),
    detail: protectedProcedure.input(z.object({ id: z.string().min(1) })).query(async ({ ctx, input }) => {
        getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        const [tasks, notes] = await Promise.all([
            db
                .select({
                id: crmTask.id,
                title: crmTask.title,
                status: crmTask.status,
                priority: crmTask.priority,
                dueDate: crmTask.dueDate,
                completedAt: crmTask.completedAt,
                assignedToId: crmTask.assignedToId,
                assignedToName: user.name,
                kind: sql `${crmTask.customFields}->>'kind'`,
            })
                .from(crmTask)
                .leftJoin(user, eq(user.id, crmTask.assignedToId))
                .where(eq(crmTask.dealId, deal.id))
                .orderBy(asc(crmTask.status), asc(crmTask.dueDate))
                .limit(50),
            db
                .select({
                id: crmNote.id,
                content: crmNote.content,
                createdAt: crmNote.createdAt,
                authorName: user.name,
            })
                .from(crmNote)
                .leftJoin(user, eq(user.id, crmNote.createdById))
                .where(eq(crmNote.dealId, deal.id))
                .orderBy(desc(crmNote.createdAt))
                .limit(50),
        ]);
        const custom = fields(deal.customFields);
        const insights = (deal.aiInsights ?? {});
        return {
            id: deal.id,
            name: deal.name,
            description: deal.description,
            amount: deal.amount,
            currency: deal.currency,
            isClosed: deal.isClosed,
            isWon: deal.isWon,
            lostReason: deal.lostReason,
            createdAt: deal.createdAt,
            service: custom.serviceLabel ?? null,
            budget: custom.budgetLabel ?? null,
            plan: custom.plan ?? null,
            message: custom.message ?? null,
            form: custom.form ?? null,
            attribution: attributionOf(deal.customFields),
            pipeline: {
                id: oneRelation(deal.pipeline).id,
                name: oneRelation(deal.pipeline).name,
                stages: oneRelation(deal.pipeline).stages.map((stage) => ({ id: stage.id, name: stage.name, color: stage.color })),
            },
            stageId: deal.stageId,
            owner: deal.owner,
            contact: deal.primaryContact
                ? {
                    id: oneRelation(deal.primaryContact).id,
                    fullName: oneRelation(deal.primaryContact).fullName,
                    email: oneRelation(deal.primaryContact).email,
                    phone: oneRelation(deal.primaryContact).phone,
                }
                : null,
            company: deal.company ? { id: oneRelation(deal.company).id, name: oneRelation(deal.company).name } : null,
            npanelTeam: deal.npanelTeam,
            tasks,
            notes,
            assist: typeof insights.summary === "string"
                ? {
                    summary: insights.summary,
                    nextStep: insights.nextBestAction ?? "",
                    questions: Array.isArray(insights.questions) ? insights.questions : [],
                    replyDraft: insights.replyDraft ?? "",
                    generatedAt: insights.lastAnalyzedAt ?? null,
                }
                : null,
        };
    }),
    /** Live payment and delivery status from nPanel for the deal's customer. */
    npanelStatus: protectedProcedure.input(z.object({ id: z.string().min(1) })).query(async ({ ctx, input }) => {
        getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        const email = oneRelation(deal.primaryContact)?.email?.trim().toLowerCase() ?? null;
        const suggestion = !deal.npanelTeamId && email ? await findNpanelTeamForEmail(db, email).catch(() => null) : null;
        const teamId = deal.npanelTeamId;
        const [suggestedTeam, subscriptions, invoices, quotations] = await Promise.all([
            suggestion
                ? db
                    .select({ id: team.id, name: team.name })
                    .from(team)
                    .where(eq(team.id, suggestion.teamId))
                    .limit(1)
                    .then(([row]) => row ?? null)
                : Promise.resolve(null),
            teamId
                ? db.query.niscClientSubscription.findMany({
                    where: eq(niscClientSubscription.teamId, teamId),
                    columns: {
                        id: true,
                        name: true,
                        status: true,
                        primaryDomain: true,
                        progressPercent: true,
                        progressStatus: true,
                        nextRenewalDate: true,
                        createdAt: true,
                    },
                    with: {
                        product: { columns: { name: true } },
                        productPlan: { columns: { name: true } },
                    },
                    orderBy: [desc(niscClientSubscription.createdAt)],
                    limit: 30,
                })
                : Promise.resolve([]),
            teamId
                ? db
                    .select({
                    id: invoice.id,
                    invoiceNumber: invoice.invoiceNumber,
                    status: invoice.status,
                    amount: invoice.amount,
                    amountPaid: invoice.amountPaid,
                    amountRemaining: invoice.amountRemaining,
                    currency: invoice.currency,
                    dueDate: invoice.dueDate,
                    paidAt: invoice.paidAt,
                })
                    .from(invoice)
                    .where(eq(invoice.teamId, teamId))
                    .orderBy(desc(invoice.createdAt))
                    .limit(15)
                : Promise.resolve([]),
            email || suggestion
                ? db
                    .select({
                    id: quotation.id,
                    quotationNumber: quotation.quotationNumber,
                    status: quotation.status,
                    amount: quotation.amount,
                    currency: quotation.currency,
                    createdAt: quotation.createdAt,
                })
                    .from(quotation)
                    .where(or(email ? sql `lower(${quotation.customerEmail}) = ${email}` : undefined, suggestion ? eq(quotation.linkedUserId, suggestion.userId) : undefined))
                    .orderBy(desc(quotation.createdAt))
                    .limit(10)
                : Promise.resolve([]),
        ]);
        return {
            linkedTeam: deal.npanelTeam,
            suggestedTeam,
            subscriptions: subscriptions.map((sub) => ({
                id: sub.id,
                name: [oneRelation(sub.product)?.name, oneRelation(sub.productPlan)?.name].filter(Boolean).join(" · ") || sub.name || "Service",
                domain: sub.primaryDomain,
                status: sub.status,
                progressStatus: sub.progressStatus,
                progressPercent: sub.progressPercent,
                nextRenewalDate: sub.nextRenewalDate,
            })),
            invoices,
            quotations,
        };
    }),
    linkTeam: protectedProcedure
        .input(z.object({ id: z.string().min(1), teamId: z.string().min(1).nullable() }))
        .mutation(async ({ ctx, input }) => {
        const me = getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        if (input.teamId) {
            const [row] = await db.select({ id: team.id }).from(team).where(eq(team.id, input.teamId)).limit(1);
            if (!row)
                throw new TRPCError({ code: "NOT_FOUND", message: "That organisation no longer exists." });
        }
        await db
            .update(crmDeal)
            .set({ npanelTeamId: input.teamId, updatedAt: new Date() })
            .where(eq(crmDeal.id, deal.id));
        await logUpdate({
            db,
            entityType: "deal",
            entityId: deal.id,
            entityName: deal.name,
            changes: [{ field: "npanelTeamId", oldValue: deal.npanelTeamId, newValue: input.teamId }],
            userId: me.id,
            ctx,
        });
        return { ok: true };
    }),
    /** Hand the deal and its open tasks to another staff member. */
    reassign: protectedProcedure
        .input(z.object({ id: z.string().min(1), ownerId: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const me = getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        assertCanAccessResource({ userId: me.id, ownerId: deal.ownerId, role: me.role, resourceType: "deal" });
        const [owner] = await db
            .select({ id: user.id })
            .from(user)
            .where(and(eq(user.id, input.ownerId), inArray(user.role, [...AGENCY_USER_ROLES])))
            .limit(1);
        if (!owner)
            throw new TRPCError({ code: "BAD_REQUEST", message: "Choose a Nisc Cloud staff member." });
        await db.transaction(async (tx) => {
            await tx.update(crmDeal).set({ ownerId: owner.id, updatedAt: new Date() }).where(eq(crmDeal.id, deal.id));
            await tx
                .update(crmTask)
                .set({ assignedToId: owner.id, updatedAt: new Date() })
                .where(and(eq(crmTask.dealId, deal.id), OPEN_TASK));
        });
        await logUpdate({
            db,
            entityType: "deal",
            entityId: deal.id,
            entityName: deal.name,
            changes: [{ field: "ownerId", oldValue: deal.ownerId, newValue: owner.id }],
            userId: me.id,
            ctx,
        });
        return { ok: true };
    }),
    /** Record that the first reply went out without moving the stage. */
    markReplied: protectedProcedure.input(z.object({ id: z.string().min(1) })).mutation(async ({ ctx, input }) => {
        getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        await completeFirstReply(db, deal.id, deal.primaryContactId);
        return { ok: true };
    }),
    /** Staff who can own leads, for owner pickers. */
    staff: protectedProcedure.query(async ({ ctx }) => {
        getAuthenticatedUser(ctx);
        return db
            .select({ id: user.id, name: user.name, email: user.email })
            .from(user)
            .where(and(inArray(user.role, [...AGENCY_USER_ROLES]), or(sql `${user.banned} is null`, eq(user.banned, false))))
            .orderBy(asc(user.name));
    }),
    /** Zepo summary, qualifying questions and a reply draft. Saved on the deal. */
    summarize: protectedProcedure.input(z.object({ id: z.string().min(1) })).mutation(async ({ ctx, input }) => {
        getAuthenticatedUser(ctx);
        const deal = await loadDeal(input.id);
        const custom = fields(deal.customFields);
        const activeServices = deal.npanelTeamId
            ? (await db.query.niscClientSubscription.findMany({
                where: and(eq(niscClientSubscription.teamId, deal.npanelTeamId), inArray(niscClientSubscription.status, ["ACTIVE", "PROCESSING", "PENDING"])),
                columns: { name: true },
                with: { product: { columns: { name: true } } },
                limit: 10,
            })).map((sub) => oneRelation(sub.product)?.name ?? sub.name ?? "Service")
            : [];
        const assist = await generateLeadAssist({
            firstName: oneRelation(deal.primaryContact)?.firstName ?? "there",
            company: oneRelation(deal.company)?.name ?? null,
            service: custom.serviceLabel ?? oneRelation(deal.pipeline).name,
            budget: custom.budgetLabel ?? null,
            plan: custom.plan ?? null,
            message: custom.message ?? deal.description ?? null,
            existingCustomer: Boolean(deal.npanelTeamId),
            activeServices,
        }).catch((error) => {
            console.error("[crm] lead assist failed", error);
            return null;
        });
        if (!assist) {
            throw new TRPCError({
                code: "SERVICE_UNAVAILABLE",
                message: "Zepo could not write a summary right now. Try again in a minute.",
            });
        }
        const generatedAt = new Date().toISOString();
        await db
            .update(crmDeal)
            .set({
            aiInsights: {
                ...(deal.aiInsights ?? {}),
                summary: assist.summary,
                nextBestAction: assist.nextStep,
                questions: assist.questions,
                replyDraft: assist.replyDraft,
                lastAnalyzedAt: generatedAt,
            },
            updatedAt: new Date(),
        })
            .where(eq(crmDeal.id, deal.id));
        return { ...assist, generatedAt };
    }),
});
