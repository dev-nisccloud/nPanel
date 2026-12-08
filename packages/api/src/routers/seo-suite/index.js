import * as crypto from "crypto";
import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, ilike, inArray, isNull, ne, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import { team as teamTable } from "@npanel/db/schema/teams";
import { SEO_SUITE_DEFAULT_LANGUAGE_CODE, SEO_SUITE_DEFAULT_LOCATION_CODE, SEO_SUITE_DEFAULT_LOCATION_NAME, seoSuiteAiEntity, seoSuiteAiMentionSnapshot, seoSuiteAlertEvent, seoSuiteAlertRule, seoSuiteAuditIssue, seoSuiteAuditPage, seoSuiteAuditRun, seoSuiteBacklinkSnapshot, seoSuiteDomainSnapshot, seoSuiteHistoricalBacklink, seoSuiteHistoricalTraffic, seoSuiteKeywordList, seoSuiteProject, seoSuitePromptRun, seoSuiteRankKeyword, seoSuiteRankResult, seoSuiteRankTracker, seoSuiteReportRun, seoSuiteSavedKeyword, seoSuiteSerpCache, seoSuiteTrackedPrompt, seoSuiteVendorUsage, } from "@npanel/db/schema/seo-suite";
import { z } from "zod";
import { assertDataForSeoConfigured, dataForSeoLiveResult, dataForSeoRequest, isDataForSeoConfigured, normalizeDomain, } from "../../lib/dataforseo-client";
import { protectedProcedure, router } from "../../trpc";
import { enqueueSeoSuiteAuditJob, enqueueSeoSuiteRankJob } from "../../lib/qstash/seo-suite-jobs";
import { captureAiVisibility, createSeoReport, processSeoSuiteAuditRun, processSeoSuiteRankTracker, } from "../../lib/seo-suite-jobs";
import { SeoSuiteService } from "../../services/SeoSuiteService";
import { canAccessSeoSuiteProject, isSeoSuiteAgencyRole, } from "../../lib/seo-suite-access";
import { getSeoDataCreditsUsage, loadTeamSeoEntitlement, parseUsageLimit, refundSeoDataCredits, reserveSeoDataCredits, SEO_SUITE_CUSTOMER_PROCEDURES, SEO_SUITE_DATA_CREDIT_COSTS, SEO_SUITE_WEBSITES_USAGE_KIND, SEO_TRACKED_KEYWORDS_USAGE_KIND, SeoCreditsError, seoSuiteProcedureName, } from "../../lib/seo-suite-entitlements";
import { loadProfileForTeam, refreshSeoRecommendations } from "../../lib/seo-recommendation-refresh";
import { evaluateProjectAlerts } from "../../lib/seo-alert-eval";
import { auditCheckCategory, auditCheckLabel } from "../../lib/seo-audit-labels";
import { automationEvent, seoFix, workflowRun, workflowSchedule } from "@npanel/db/schema/automation";
import { seoSuiteRecommendation } from "@npanel/db/schema/seo-suite";
import { decideSeoFix, editSeoFixProposal, getFixProject, SEO_FIX_OPEN_STATUSES, SeoFixError } from "../../lib/seo-fix-service";
import { dispatchDueWorkflows, loadSchedule, requestManualRun, setScheduleState, upsertWorkflowSchedule, WorkflowError, } from "../../lib/workflow-service";
import { getWorkflowType, WORKFLOW_TYPES } from "../../lib/workflow-rules";
import { assertTeamPermission } from "../../lib/team-permissions/assert";
import { getUserTeamIds } from "../imagegen-studio/team-scope";
async function getAuthenticatedUser(ctx) {
    const user = ctx.session?.user;
    if (!user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in." });
    }
    const sessionRole = user?.role;
    if (sessionRole)
        return { id: user.id, role: sessionRole };
    const dbUser = await db.query.user.findFirst({
        where: eq(userTable.id, user.id),
        columns: { id: true, role: true },
    });
    if (!dbUser) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "User not found." });
    }
    return { id: dbUser.id, role: dbUser.role };
}
/** Customer access to a team's SEO Suite: team permission plus an active SEO subscription. */
async function assertCustomerTeamAccess(actor, teamId) {
    const cached = actor.teamEntitlements.get(teamId);
    if (cached)
        return cached;
    if (!actor.teamIds.includes(teamId)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found." });
    }
    await assertTeamPermission({
        teamId,
        userId: actor.id,
        userRole: actor.role,
        key: "seo.reports",
        access: actor.access,
    });
    const entitlement = await loadTeamSeoEntitlement(teamId);
    if (!entitlement) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "Your team needs an active Ovnia Discover plan to use Ovnia Discover.",
        });
    }
    actor.teamEntitlements.set(teamId, entitlement);
    return entitlement;
}
async function getProjectOrThrow(actor, projectId) {
    const project = await db.query.seoSuiteProject.findFirst({
        where: eq(seoSuiteProject.id, projectId),
    });
    if (!project || project.archivedAt || !canAccessSeoSuiteProject(actor, project)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found." });
    }
    if (!isSeoSuiteAgencyRole(actor.role) && project.teamId) {
        await assertCustomerTeamAccess(actor, project.teamId);
    }
    return project;
}
/**
 * Staff can call every procedure. Customers can only call SEO_SUITE_CUSTOMER_PROCEDURES, and paid
 * lookups reserve SEO data credits first; credits are refunded when the lookup fails.
 */
const seoSuiteProcedure = protectedProcedure.use(async ({ ctx, next, path, type, getRawInput }) => {
    const user = await getAuthenticatedUser(ctx);
    const access = type === "query" ? "read" : "write";
    if (isSeoSuiteAgencyRole(user.role)) {
        const seoSuiteActor = { ...user, teamIds: [], access, teamEntitlements: new Map() };
        return next({ ctx: { seoSuiteActor } });
    }
    const procedure = seoSuiteProcedureName(path);
    if (!SEO_SUITE_CUSTOMER_PROCEDURES.has(procedure)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This SEO tool is run by the Nisc team." });
    }
    const seoSuiteActor = {
        ...user,
        teamIds: await getUserTeamIds(user.id),
        access,
        teamEntitlements: new Map(),
    };
    const cost = SEO_SUITE_DATA_CREDIT_COSTS[procedure];
    if (!cost)
        return next({ ctx: { seoSuiteActor } });
    const rawInput = (await getRawInput());
    if (typeof rawInput?.projectId !== "string") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "A project is required." });
    }
    const project = await getProjectOrThrow(seoSuiteActor, rawInput.projectId);
    const entitlement = project.teamId ? seoSuiteActor.teamEntitlements.get(project.teamId) : undefined;
    if (!entitlement) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This project is not covered by an Ovnia Discover plan." });
    }
    let reservation;
    try {
        reservation = await reserveSeoDataCredits({
            entitlement,
            userId: user.id,
            procedure,
            cost,
            projectId: project.id,
        });
    }
    catch (error) {
        if (error instanceof SeoCreditsError) {
            throw new TRPCError({ code: "FORBIDDEN", message: error.message });
        }
        throw error;
    }
    const result = await next({ ctx: { seoSuiteActor } });
    if (!result.ok) {
        await refundSeoDataCredits(reservation, user.id, result.error.code).catch((error) => {
            console.error("[seo-suite] credit refund failed", error);
        });
    }
    return result;
});
function getSeoSuiteActor(ctx) {
    return ctx.seoSuiteActor;
}
function projectScope(actor) {
    if (isSeoSuiteAgencyRole(actor.role))
        return undefined;
    return actor.teamIds.length > 0
        ? inArray(seoSuiteProject.teamId, [...actor.teamIds])
        : sql `false`;
}
function usageWriter(ctx) {
    return {
        projectId: ctx.projectId,
        teamId: ctx.teamId,
        userId: ctx.userId,
        onUsage: async (info) => {
            await db.insert(seoSuiteVendorUsage).values({
                id: crypto.randomUUID(),
                projectId: ctx.projectId ?? null,
                teamId: ctx.teamId ?? null,
                userId: ctx.userId ?? null,
                api: info.api,
                endpoint: info.endpoint,
                units: info.units,
                costEstimate: info.costEstimate,
                meta: info.meta ?? null,
                createdAt: new Date(),
            });
        },
    };
}
async function getCachedOrFetch(opts) {
    const now = new Date();
    const existing = await db.query.seoSuiteSerpCache.findFirst({
        where: and(eq(seoSuiteSerpCache.cacheKey, opts.cacheKey)),
    });
    if (existing && existing.expiresAt > now && existing.payload != null) {
        return existing.payload;
    }
    const payload = await opts.fetch();
    const expiresAt = new Date(Date.now() + opts.ttlMs);
    if (existing) {
        await db
            .update(seoSuiteSerpCache)
            .set({ payload, expiresAt, endpoint: opts.endpoint })
            .where(eq(seoSuiteSerpCache.id, existing.id));
    }
    else {
        await db.insert(seoSuiteSerpCache).values({
            id: crypto.randomUUID(),
            projectId: opts.projectId ?? null,
            cacheKey: opts.cacheKey,
            endpoint: opts.endpoint,
            payload,
            expiresAt,
            createdAt: now,
        });
    }
    return payload;
}
const projectCreateSchema = z.object({
    name: z.string().min(1).max(200),
    primaryDomain: z
        .string()
        .min(1)
        .max(255)
        .refine((domain) => {
        // Remove protocol if present
        const cleaned = domain.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
        // Validate domain format (basic check for valid characters and structure)
        const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
        return domainRegex.test(cleaned);
    }, { message: "Please enter a valid domain (e.g., example.com)" })
        .transform((domain) => {
        // Normalize: remove protocol and trailing paths
        return domain.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    }),
    locationCode: z.number().int().optional(),
    locationName: z.string().min(1).optional(),
    languageCode: z.string().min(2).max(10).optional(),
    brandEntities: z.array(z.string()).optional(),
    competitorDomains: z.array(z.string()).optional(),
    teamId: z.string().optional().nullable(),
    /** Customers create projects for the team they are working in. */
    teamSlug: z.string().optional(),
    gscSiteId: z.string().optional().nullable(),
    ga4PropertyId: z.string().optional().nullable(),
});
/** Fields only staff may set: they move a project between teams, websites or reporting properties. */
const STAFF_ONLY_PROJECT_FIELDS = ["primaryDomain", "teamId", "gscSiteId", "ga4PropertyId"];
const projectUpdateSchema = projectCreateSchema.partial().extend({
    id: z.string().min(1),
});
/** A staff link is refused when the team cannot run checks or has no room for another website. */
async function assertStaffCanAttachTeam(input) {
    const found = await db.query.team.findFirst({ where: eq(teamTable.id, input.teamId), columns: { id: true } });
    if (!found)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    const entitlement = await loadTeamSeoEntitlement(input.teamId);
    if (!entitlement) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This team has no active Ovnia Discover plan, so checks cannot run for it." });
    }
    const others = await db
        .select({ id: seoSuiteProject.id, primaryDomain: seoSuiteProject.primaryDomain })
        .from(seoSuiteProject)
        .where(and(eq(seoSuiteProject.teamId, input.teamId), isNull(seoSuiteProject.archivedAt), input.exceptProjectId ? ne(seoSuiteProject.id, input.exceptProjectId) : undefined));
    if (others.some((project) => project.primaryDomain === input.domain)) {
        throw new TRPCError({ code: "CONFLICT", message: "This team already has a project for this website." });
    }
    const limit = parseUsageLimit(entitlement.usage.get(SEO_SUITE_WEBSITES_USAGE_KIND)?.credits);
    if (limit !== null && others.length >= limit) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: limit === 0 ? "This team's Ovnia Discover plan does not include websites yet." : `This team's plan covers ${limit} website${limit === 1 ? "" : "s"}.`,
        });
    }
}
async function projectHasOpenSchedule(projectId) {
    const [row] = await db
        .select({ id: workflowSchedule.id })
        .from(workflowSchedule)
        .where(and(eq(workflowSchedule.subjectType, "seo_project"), eq(workflowSchedule.subjectId, projectId), ne(workflowSchedule.status, "cancelled")))
        .limit(1);
    return Boolean(row);
}
async function teamIdBySlugOrThrow(teamSlug) {
    const found = await db.query.team.findFirst({
        where: eq(teamTable.slug, teamSlug),
        columns: { id: true },
    });
    if (!found)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    return found.id;
}
export const seoSuiteRouter = router({
    credentialsStatus: seoSuiteProcedure.query(async () => {
        return { configured: isDataForSeoConfigured() };
    }),
    listProjects: seoSuiteProcedure
        .input(z.object({ search: z.string().optional(), teamSlug: z.string().optional() }).optional())
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const search = input?.search?.trim();
        let teamId;
        if (input?.teamSlug) {
            teamId = await teamIdBySlugOrThrow(input.teamSlug);
            if (!isSeoSuiteAgencyRole(user.role))
                await assertCustomerTeamAccess(user, teamId);
        }
        else if (!isSeoSuiteAgencyRole(user.role)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Team context is required." });
        }
        const rows = await db.query.seoSuiteProject.findMany({
            where: and(isNull(seoSuiteProject.archivedAt), projectScope(user), teamId ? eq(seoSuiteProject.teamId, teamId) : undefined, search
                ? or(ilike(seoSuiteProject.name, `%${search}%`), ilike(seoSuiteProject.primaryDomain, `%${search}%`))
                : undefined),
            orderBy: [desc(seoSuiteProject.updatedAt)],
        });
        return rows;
    }),
    /** Plan limits and current usage for a team: websites, tracked keywords and SEO data credits. */
    teamUsage: seoSuiteProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const teamId = await teamIdBySlugOrThrow(input.teamSlug);
        const entitlement = isSeoSuiteAgencyRole(user.role)
            ? await loadTeamSeoEntitlement(teamId)
            : await assertCustomerTeamAccess(user, teamId);
        if (!entitlement)
            return null;
        const [[websites], [trackedKeywords], credits] = await Promise.all([
            db
                .select({ count: sql `count(*)::int` })
                .from(seoSuiteProject)
                .where(and(eq(seoSuiteProject.teamId, teamId), isNull(seoSuiteProject.archivedAt))),
            db
                .select({ count: sql `count(*)::int` })
                .from(seoSuiteRankKeyword)
                .innerJoin(seoSuiteProject, eq(seoSuiteProject.id, seoSuiteRankKeyword.projectId))
                .where(eq(seoSuiteProject.teamId, teamId)),
            getSeoDataCreditsUsage(entitlement),
        ]);
        const limitOf = (kind) => parseUsageLimit(entitlement.usage.get(kind)?.credits);
        return {
            websites: { used: websites?.count ?? 0, limit: limitOf(SEO_SUITE_WEBSITES_USAGE_KIND) },
            trackedKeywords: { used: trackedKeywords?.count ?? 0, limit: limitOf(SEO_TRACKED_KEYWORDS_USAGE_KIND) },
            dataCredits: { used: credits.used, limit: credits.limit, periodStart: credits.periodStart },
            creditCosts: SEO_SUITE_DATA_CREDIT_COSTS,
        };
    }),
    getProject: seoSuiteProcedure
        .input(z.object({ id: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        return getProjectOrThrow(user, input.id);
    }),
    /** Staff search for a team to link. Teams without a plan or room are returned so the reason can be shown. */
    searchTeamsForLink: seoSuiteProcedure
        .input(z.object({ search: z.string().max(80) }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        if (!isSeoSuiteAgencyRole(user.role)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "This is done by the Nisc team." });
        }
        const term = input.search.trim().replace(/[%_\\]/g, "");
        if (term.length < 2)
            return [];
        const teams = await db
            .select({ id: teamTable.id, name: teamTable.name, slug: teamTable.slug })
            .from(teamTable)
            .where(or(ilike(teamTable.name, `%${term}%`), ilike(teamTable.slug, `%${term}%`)))
            .orderBy(asc(teamTable.name))
            .limit(8);
        return Promise.all(teams.map(async (row) => {
            const entitlement = await loadTeamSeoEntitlement(row.id);
            const [count] = await db
                .select({ count: sql `count(*)::int` })
                .from(seoSuiteProject)
                .where(and(eq(seoSuiteProject.teamId, row.id), isNull(seoSuiteProject.archivedAt)));
            return {
                id: row.id,
                name: row.name,
                slug: row.slug,
                hasSeoPlan: entitlement != null,
                websitesUsed: count?.count ?? 0,
                websitesLimit: entitlement ? parseUsageLimit(entitlement.usage.get(SEO_SUITE_WEBSITES_USAGE_KIND)?.credits) : 0,
            };
        }));
    }),
    createProject: seoSuiteProcedure.input(projectCreateSchema).mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const id = crypto.randomUUID();
        const domain = normalizeDomain(input.primaryDomain);
        const isStaff = isSeoSuiteAgencyRole(user.role);
        let teamId = input.teamId ?? null;
        if (input.teamSlug)
            teamId = await teamIdBySlugOrThrow(input.teamSlug);
        if (!isStaff) {
            if (!input.teamSlug || !teamId) {
                throw new TRPCError({ code: "BAD_REQUEST", message: "Team context is required." });
            }
            const entitlement = await assertCustomerTeamAccess(user, teamId);
            const activeProjects = await db
                .select({ primaryDomain: seoSuiteProject.primaryDomain })
                .from(seoSuiteProject)
                .where(and(eq(seoSuiteProject.teamId, teamId), isNull(seoSuiteProject.archivedAt)));
            if (activeProjects.some((p) => p.primaryDomain === domain)) {
                throw new TRPCError({ code: "CONFLICT", message: "Your team already has a project for this website." });
            }
            const limit = parseUsageLimit(entitlement.usage.get(SEO_SUITE_WEBSITES_USAGE_KIND)?.credits);
            if (limit !== null && activeProjects.length >= limit) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: limit === 0
                        ? "Your Ovnia Discover plan does not include self-service websites yet. Contact Nisc to add one."
                        : `Your plan covers ${limit} website${limit === 1 ? "" : "s"}. Archive a project or upgrade to add another.`,
                });
            }
        }
        else if (teamId) {
            await assertStaffCanAttachTeam({ teamId, domain });
        }
        await db.insert(seoSuiteProject).values({
            id,
            name: input.name.trim(),
            primaryDomain: domain,
            locationCode: input.locationCode ?? SEO_SUITE_DEFAULT_LOCATION_CODE,
            locationName: input.locationName ?? SEO_SUITE_DEFAULT_LOCATION_NAME,
            languageCode: input.languageCode ?? SEO_SUITE_DEFAULT_LANGUAGE_CODE,
            brandEntities: input.brandEntities ?? [],
            competitorDomains: (input.competitorDomains ?? []).map(normalizeDomain),
            teamId,
            gscSiteId: isStaff ? input.gscSiteId ?? null : null,
            ga4PropertyId: isStaff ? input.ga4PropertyId ?? null : null,
            createdById: user.id,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        const defaultListId = crypto.randomUUID();
        await db.insert(seoSuiteKeywordList).values({
            id: defaultListId,
            projectId: id,
            name: "Default",
            description: "Default keyword list",
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        await db.insert(seoSuiteRankTracker).values({
            id: crypto.randomUUID(),
            projectId: id,
            name: "Default",
            schedule: "weekly",
            device: "desktop",
            engine: "google",
            locationCode: input.locationCode ?? SEO_SUITE_DEFAULT_LOCATION_CODE,
            languageCode: input.languageCode ?? SEO_SUITE_DEFAULT_LANGUAGE_CODE,
            enabled: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return getProjectOrThrow(user, id);
    }),
    updateProject: seoSuiteProcedure.input(projectUpdateSchema).mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.id);
        if (!isSeoSuiteAgencyRole(user.role) && STAFF_ONLY_PROJECT_FIELDS.some((field) => input[field] !== undefined)) {
            throw new TRPCError({
                code: "FORBIDDEN",
                message: "Ask Nisc to change the website, team or reporting properties of a project.",
            });
        }
        const { id, teamSlug: _teamSlug, ...rest } = input;
        if (rest.teamId !== undefined && rest.teamId !== project.teamId) {
            if (await projectHasOpenSchedule(project.id)) {
                throw new TRPCError({ code: "CONFLICT", message: "Turn off this project's checks before changing its team." });
            }
            if (rest.teamId) {
                const domain = rest.primaryDomain !== undefined ? normalizeDomain(rest.primaryDomain) : project.primaryDomain;
                await assertStaffCanAttachTeam({ teamId: rest.teamId, domain, exceptProjectId: project.id });
            }
        }
        await db
            .update(seoSuiteProject)
            .set({
            ...(rest.name !== undefined ? { name: rest.name.trim() } : {}),
            ...(rest.primaryDomain !== undefined
                ? { primaryDomain: normalizeDomain(rest.primaryDomain) }
                : {}),
            ...(rest.locationCode !== undefined ? { locationCode: rest.locationCode } : {}),
            ...(rest.locationName !== undefined ? { locationName: rest.locationName } : {}),
            ...(rest.languageCode !== undefined ? { languageCode: rest.languageCode } : {}),
            ...(rest.brandEntities !== undefined ? { brandEntities: rest.brandEntities } : {}),
            ...(rest.competitorDomains !== undefined
                ? { competitorDomains: rest.competitorDomains.map(normalizeDomain) }
                : {}),
            ...(rest.teamId !== undefined ? { teamId: rest.teamId } : {}),
            ...(rest.gscSiteId !== undefined ? { gscSiteId: rest.gscSiteId } : {}),
            ...(rest.ga4PropertyId !== undefined ? { ga4PropertyId: rest.ga4PropertyId } : {}),
            updatedAt: new Date(),
        })
            .where(eq(seoSuiteProject.id, id));
        return getProjectOrThrow(user, id);
    }),
    archiveProject: seoSuiteProcedure
        .input(z.object({ id: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.id);
        await db
            .update(seoSuiteProject)
            .set({ archivedAt: new Date(), updatedAt: new Date() })
            .where(eq(seoSuiteProject.id, input.id));
        return { ok: true };
    }),
    // ── Keyword research ──────────────────────────────────────────────
    keywordResearch: seoSuiteProcedure
        .input(z.object({
        projectId: z.string().min(1),
        mode: z.enum(["ideas", "suggestions", "related", "for_site"]),
        seeds: z.array(z.string().min(1)).min(1).max(10),
        limit: z.number().int().min(1).max(200).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        assertDataForSeoConfigured();
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const limit = input.limit ?? 50;
        const location_code = project.locationCode;
        const language_code = project.languageCode;
        let path = "";
        let body = [];
        if (input.mode === "ideas") {
            path = "/v3/dataforseo_labs/google/keyword_ideas/live";
            body = [
                {
                    keywords: input.seeds,
                    location_code,
                    language_code,
                    limit,
                    include_serp_info: true,
                },
            ];
        }
        else if (input.mode === "suggestions") {
            path = "/v3/dataforseo_labs/google/keyword_suggestions/live";
            body = [
                {
                    keyword: input.seeds[0],
                    location_code,
                    language_code,
                    limit,
                    include_serp_info: true,
                },
            ];
        }
        else if (input.mode === "related") {
            path = "/v3/dataforseo_labs/google/related_keywords/live";
            body = [
                {
                    keyword: input.seeds[0],
                    location_code,
                    language_code,
                    limit,
                    include_serp_info: true,
                },
            ];
        }
        else {
            path = "/v3/dataforseo_labs/google/keywords_for_site/live";
            body = [
                {
                    target: normalizeDomain(input.seeds[0] || project.primaryDomain),
                    location_code,
                    language_code,
                    limit,
                    include_serp_info: true,
                },
            ];
        }
        const result = await dataForSeoLiveResult(path, body, usage);
        const items = result?.flatMap((block) => {
            const b = block;
            return Array.isArray(b.items) ? b.items : [block];
        }) ?? [];
        return { items, mode: input.mode };
    }),
    keywordOverview: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keyword: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const cacheKey = `kw-overview:${project.locationCode}:${project.languageCode}:${input.keyword.toLowerCase()}`;
        return getCachedOrFetch({
            projectId: project.id,
            cacheKey,
            endpoint: "/v3/dataforseo_labs/google/keyword_overview/live",
            ttlMs: 24 * 60 * 60 * 1000,
            fetch: async () => {
                const result = await dataForSeoLiveResult("/v3/dataforseo_labs/google/keyword_overview/live", [
                    {
                        keywords: [input.keyword],
                        location_code: project.locationCode,
                        language_code: project.languageCode,
                        include_serp_info: true,
                    },
                ], usage);
                return result?.[0] ?? null;
            },
        });
    }),
    // ── Domain overview ───────────────────────────────────────────────
    domainOverview: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional(), includeSubdomains: z.boolean().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        return await SeoSuiteService.getDomainOverview({
            projectId: project.id,
            domain: target,
            includeSubdomains: input.includeSubdomains ?? true,
            locationCode: project.locationCode,
            languageCode: project.languageCode,
        });
    }),
    latestDomainSnapshot: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const snapshot = await db.query.seoSuiteDomainSnapshot.findFirst({
            where: eq(seoSuiteDomainSnapshot.projectId, input.projectId),
            orderBy: [desc(seoSuiteDomainSnapshot.capturedAt)],
        });
        if (!snapshot)
            return null;
        return {
            ...snapshot,
            metrics: {
                domain: snapshot.target,
                organicTraffic: snapshot.organicTraffic,
                organicKeywords: snapshot.organicKeywords,
                pos1Keywords: snapshot.pos1Count,
                pos2_3Keywords: snapshot.pos2_3Count,
                pos4_10Keywords: snapshot.pos4_10Count,
                pos11_20Keywords: snapshot.pos11_20Count,
                hasData: snapshot.hasData === 1,
                fetchedAt: snapshot.capturedAt.toISOString(),
            },
            rankedKeywords: snapshot.rankedKeywords,
            pages: snapshot.pages,
        };
    }),
    // ── Competitors ───────────────────────────────────────────────────
    competitorsDomain: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), limit: z.number().int().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/dataforseo_labs/google/competitors_domain/live", [
            {
                target: project.primaryDomain,
                location_code: project.locationCode,
                language_code: project.languageCode,
                limit: input.limit ?? 20,
            },
        ], usage);
        return { items: result?.[0] ?? result };
    }),
    keywordGap: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        competitor: z.string().min(1),
        intersections: z.boolean().optional(),
        limit: z.number().int().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const competitor = normalizeDomain(input.competitor);
        const result = await dataForSeoLiveResult("/v3/dataforseo_labs/google/domain_intersection/live", [
            {
                target1: project.primaryDomain,
                target2: competitor,
                location_code: project.locationCode,
                language_code: project.languageCode,
                intersections: input.intersections ?? false,
                limit: input.limit ?? 50,
            },
        ], usage);
        return { items: result?.[0] ?? result, competitor };
    }),
    linkGap: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), competitors: z.array(z.string()).min(1).max(5) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const targets = [project.primaryDomain, ...input.competitors.map(normalizeDomain)];
        const result = await dataForSeoLiveResult("/v3/backlinks/domain_intersection/live", [
            {
                targets: Object.fromEntries(targets.map((t, i) => [`${i + 1}`, { target: t }])),
                exclude_targets: [project.primaryDomain],
                limit: 50,
            },
        ], usage);
        return { items: result?.[0] ?? result };
    }),
    // ── Backlinks ─────────────────────────────────────────────────────
    backlinksSummary: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const cacheKey = `backlinks-summary:${target}`;
        const summary = await getCachedOrFetch({
            projectId: project.id,
            cacheKey,
            endpoint: "/v3/backlinks/summary/live",
            ttlMs: 48 * 60 * 60 * 1000,
            fetch: async () => {
                const result = await dataForSeoLiveResult("/v3/backlinks/summary/live", [{ target, include_subdomains: true }], usage);
                return result?.[0] ?? null;
            },
        });
        await db.insert(seoSuiteBacklinkSnapshot).values({
            id: crypto.randomUUID(),
            projectId: project.id,
            target,
            summary,
            capturedAt: new Date(),
        });
        await evaluateProjectAlerts(project.id).catch((err) => console.error("[seo-alert] evaluation failed", err));
        return summary;
    }),
    backlinksList: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        target: z.string().optional(),
        mode: z.enum(["backlinks", "referring_domains", "anchors"]),
        limit: z.number().int().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const limit = input.limit ?? 50;
        const pathMap = {
            backlinks: "/v3/backlinks/backlinks/live",
            referring_domains: "/v3/backlinks/referring_domains/live",
            anchors: "/v3/backlinks/anchors/live",
        };
        const result = await dataForSeoLiveResult(pathMap[input.mode], [{ target, limit, order_by: ["rank,desc"] }], usage);
        return { items: result?.[0] ?? result, mode: input.mode };
    }),
    latestBacklinkSnapshot: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return ((await db.query.seoSuiteBacklinkSnapshot.findFirst({
            where: eq(seoSuiteBacklinkSnapshot.projectId, input.projectId),
            orderBy: [desc(seoSuiteBacklinkSnapshot.capturedAt)],
        })) ?? null);
    }),
    // ── SERP Lab ──────────────────────────────────────────────────────
    serpLive: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        keyword: z.string().min(1),
        device: z.enum(["desktop", "mobile"]).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/serp/google/organic/live/advanced", [
            {
                keyword: input.keyword,
                location_code: project.locationCode,
                language_code: project.languageCode,
                device: input.device ?? "desktop",
                depth: 20,
            },
        ], usage);
        return result?.[0] ?? null;
    }),
    // ── Saved keywords ────────────────────────────────────────────────
    listKeywordLists: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteKeywordList.findMany({
            where: eq(seoSuiteKeywordList.projectId, input.projectId),
            orderBy: [desc(seoSuiteKeywordList.createdAt)],
        });
    }),
    createKeywordList: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), name: z.string().min(1), description: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const id = crypto.randomUUID();
        await db.insert(seoSuiteKeywordList).values({
            id,
            projectId: input.projectId,
            name: input.name.trim(),
            description: input.description ?? null,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        return db.query.seoSuiteKeywordList.findFirst({ where: eq(seoSuiteKeywordList.id, id) });
    }),
    listSavedKeywords: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), listId: z.string().optional() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteSavedKeyword.findMany({
            where: and(eq(seoSuiteSavedKeyword.projectId, input.projectId), input.listId ? eq(seoSuiteSavedKeyword.listId, input.listId) : undefined),
            orderBy: [desc(seoSuiteSavedKeyword.createdAt)],
        });
    }),
    saveKeywords: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        listId: z.string().optional().nullable(),
        keywords: z.array(z.string().min(1)).min(1).max(100),
        source: z.string().optional(),
        status: z.string().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        if (input.listId) {
            const list = await db.query.seoSuiteKeywordList.findFirst({
                where: and(eq(seoSuiteKeywordList.id, input.listId), eq(seoSuiteKeywordList.projectId, project.id)),
                columns: { id: true },
            });
            if (!list)
                throw new TRPCError({ code: "NOT_FOUND", message: "Keyword list not found." });
        }
        const rows = input.keywords.map((keyword) => ({
            id: crypto.randomUUID(),
            projectId: project.id,
            listId: input.listId ?? null,
            keyword: keyword.trim(),
            locationCode: project.locationCode,
            languageCode: project.languageCode,
            tags: [],
            source: input.source ?? "manual",
            status: input.status ?? "idea",
            createdAt: new Date(),
            updatedAt: new Date(),
        }));
        await db.insert(seoSuiteSavedKeyword).values(rows);
        return { count: rows.length };
    }),
    deleteSavedKeyword: seoSuiteProcedure
        .input(z.object({ id: z.string(), projectId: z.string() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        await db
            .delete(seoSuiteSavedKeyword)
            .where(and(eq(seoSuiteSavedKeyword.id, input.id), eq(seoSuiteSavedKeyword.projectId, input.projectId)));
        return { ok: true };
    }),
    // ── Rank tracking ─────────────────────────────────────────────────
    getRankTracker: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const tracker = await db.query.seoSuiteRankTracker.findFirst({
            where: eq(seoSuiteRankTracker.projectId, input.projectId),
        });
        if (!tracker)
            return null;
        const keywords = await db.query.seoSuiteRankKeyword.findMany({
            where: eq(seoSuiteRankKeyword.trackerId, tracker.id),
            orderBy: [desc(seoSuiteRankKeyword.createdAt)],
        });
        return { tracker, keywords };
    }),
    addRankKeywords: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keywords: z.array(z.string().min(1)).min(1).max(100) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        let tracker = await db.query.seoSuiteRankTracker.findFirst({
            where: eq(seoSuiteRankTracker.projectId, project.id),
        });
        if (!tracker) {
            const id = crypto.randomUUID();
            await db.insert(seoSuiteRankTracker).values({
                id,
                projectId: project.id,
                name: "Default",
                schedule: "weekly",
                device: "desktop",
                engine: "google",
                locationCode: project.locationCode,
                languageCode: project.languageCode,
                enabled: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            tracker = await db.query.seoSuiteRankTracker.findFirst({
                where: eq(seoSuiteRankTracker.id, id),
            });
        }
        if (!tracker)
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Tracker missing" });
        if (!isSeoSuiteAgencyRole(user.role) && project.teamId) {
            const entitlement = await assertCustomerTeamAccess(user, project.teamId);
            const limit = parseUsageLimit(entitlement.usage.get(SEO_TRACKED_KEYWORDS_USAGE_KIND)?.credits);
            if (limit !== null) {
                const [{ tracked } = { tracked: 0 }] = await db
                    .select({ tracked: sql `count(*)::int` })
                    .from(seoSuiteRankKeyword)
                    .innerJoin(seoSuiteProject, eq(seoSuiteProject.id, seoSuiteRankKeyword.projectId))
                    .where(eq(seoSuiteProject.teamId, project.teamId));
                if (tracked + input.keywords.length > limit) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: `Your plan tracks up to ${limit} keywords. You are tracking ${tracked}.`,
                    });
                }
            }
        }
        await db.insert(seoSuiteRankKeyword).values(input.keywords.map((keyword) => ({
            id: crypto.randomUUID(),
            trackerId: tracker.id,
            projectId: project.id,
            keyword: keyword.trim(),
            tags: [],
            createdAt: new Date(),
        })));
        return { ok: true };
    }),
    updateRankTracker: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        schedule: z.enum(["daily", "every_3_days", "weekly"]).optional(),
        device: z.enum(["desktop", "mobile"]).optional(),
        enabled: z.boolean().optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const tracker = await db.query.seoSuiteRankTracker.findFirst({
            where: eq(seoSuiteRankTracker.projectId, input.projectId),
        });
        if (!tracker)
            throw new TRPCError({ code: "NOT_FOUND", message: "Tracker not found" });
        await db
            .update(seoSuiteRankTracker)
            .set({
            ...(input.schedule !== undefined ? { schedule: input.schedule } : {}),
            ...(input.device !== undefined ? { device: input.device } : {}),
            ...(input.enabled !== undefined ? { enabled: input.enabled } : {}),
            updatedAt: new Date(),
        })
            .where(eq(seoSuiteRankTracker.id, tracker.id));
        return { ok: true };
    }),
    runRankCheck: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        assertDataForSeoConfigured();
        const tracker = await db.query.seoSuiteRankTracker.findFirst({
            where: eq(seoSuiteRankTracker.projectId, project.id),
        });
        if (!tracker)
            throw new TRPCError({ code: "NOT_FOUND", message: "Tracker not found" });
        const enqueued = await enqueueSeoSuiteRankJob({
            trackerId: tracker.id,
            projectId: project.id,
            userId: user.id,
        });
        if (!enqueued.queued) {
            await processSeoSuiteRankTracker({
                trackerId: tracker.id,
                projectId: project.id,
                userId: user.id,
            });
        }
        return { ok: true, queued: enqueued.queued };
    }),
    listRankResults: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), rankKeywordId: z.string().optional(), limit: z.number().optional() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteRankResult.findMany({
            where: and(eq(seoSuiteRankResult.projectId, input.projectId), input.rankKeywordId
                ? eq(seoSuiteRankResult.rankKeywordId, input.rankKeywordId)
                : undefined),
            orderBy: [desc(seoSuiteRankResult.checkedAt)],
            limit: input.limit ?? 100,
        });
    }),
    // ── Site audit ────────────────────────────────────────────────────
    listAuditRuns: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteAuditRun.findMany({
            where: eq(seoSuiteAuditRun.projectId, input.projectId),
            orderBy: [desc(seoSuiteAuditRun.createdAt)],
        });
    }),
    startAudit: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        targetUrl: z.string().url().optional(),
        maxPages: z.number().int().min(1).max(500).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        assertDataForSeoConfigured();
        const targetUrl = input.targetUrl ??
            (project.primaryDomain.startsWith("http")
                ? project.primaryDomain
                : `https://${project.primaryDomain}`);
        const id = crypto.randomUUID();
        await db.insert(seoSuiteAuditRun).values({
            id,
            projectId: project.id,
            targetUrl,
            status: "pending",
            maxPages: input.maxPages ?? 100,
            createdAt: new Date(),
        });
        const enqueued = await enqueueSeoSuiteAuditJob({
            auditRunId: id,
            projectId: project.id,
            userId: user.id,
        });
        if (!enqueued.queued) {
            await processSeoSuiteAuditRun({
                auditRunId: id,
                projectId: project.id,
                userId: user.id,
            });
        }
        return { id, queued: enqueued.queued };
    }),
    getAuditRun: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), auditRunId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const run = await db.query.seoSuiteAuditRun.findFirst({
            where: and(eq(seoSuiteAuditRun.id, input.auditRunId), eq(seoSuiteAuditRun.projectId, input.projectId)),
        });
        if (!run)
            throw new TRPCError({ code: "NOT_FOUND", message: "Audit run not found" });
        const issues = await db.query.seoSuiteAuditIssue.findMany({
            where: eq(seoSuiteAuditIssue.auditRunId, run.id),
        });
        const pages = await db.query.seoSuiteAuditPage.findMany({
            where: eq(seoSuiteAuditPage.auditRunId, run.id),
            limit: 100,
        });
        return {
            run,
            issues: issues.map((issue) => ({ ...issue, title: auditCheckLabel(issue.title), category: auditCheckCategory(issue.title) })),
            pages,
        };
    }),
    instantPageAudit: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), url: z.string().url() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/on_page/instant_pages", [
            {
                url: input.url,
                enable_javascript: true,
                load_resources: true,
                enable_browser_rendering: false,
            },
        ], usage);
        return result?.[0] ?? null;
    }),
    // ── AI Visibility ─────────────────────────────────────────────────
    listAiEntities: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteAiEntity.findMany({
            where: eq(seoSuiteAiEntity.projectId, input.projectId),
        });
    }),
    upsertAiEntities: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        entities: z.array(z.object({ entityType: z.string(), value: z.string().min(1) })),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        await db.delete(seoSuiteAiEntity).where(eq(seoSuiteAiEntity.projectId, input.projectId));
        if (input.entities.length) {
            await db.insert(seoSuiteAiEntity).values(input.entities.map((e) => ({
                id: crypto.randomUUID(),
                projectId: input.projectId,
                entityType: e.entityType,
                value: e.value.trim(),
                createdAt: new Date(),
            })));
        }
        return { ok: true };
    }),
    refreshAiVisibility: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        platform: z.enum(["google", "chat_gpt"]).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const captured = await captureAiVisibility({ project, platform: input.platform, userId: user.id });
        return { items: captured.items };
    }),
    latestAiMentionSnapshot: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return ((await db.query.seoSuiteAiMentionSnapshot.findFirst({
            where: eq(seoSuiteAiMentionSnapshot.projectId, input.projectId),
            orderBy: [desc(seoSuiteAiMentionSnapshot.capturedAt)],
        })) ?? null);
    }),
    // ── Prompt Explorer ───────────────────────────────────────────────
    runPromptExplorer: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        prompt: z.string().min(1).max(4000),
        models: z.array(z.enum(["chatgpt", "claude", "gemini", "perplexity"])).min(1),
        confirmCost: z.literal(true),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        assertDataForSeoConfigured();
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const modelPath = {
            chatgpt: "/v3/ai_optimization/chat_gpt/llm_responses/live",
            claude: "/v3/ai_optimization/claude/llm_responses/live",
            gemini: "/v3/ai_optimization/gemini/llm_responses/live",
            perplexity: "/v3/ai_optimization/perplexity/llm_responses/live",
        };
        const results = {};
        for (const model of input.models) {
            try {
                const path = modelPath[model];
                if (!path)
                    continue;
                const result = await dataForSeoLiveResult(path, [{ user_prompt: input.prompt, max_output_tokens: 1024 }], usage);
                results[model] = result?.[0] ?? result;
            }
            catch (err) {
                results[model] = {
                    error: err instanceof Error ? err.message : "Failed",
                };
            }
        }
        const id = crypto.randomUUID();
        await db.insert(seoSuitePromptRun).values({
            id,
            projectId: project.id,
            prompt: input.prompt,
            models: input.models,
            results,
            createdAt: new Date(),
        });
        return { id, results };
    }),
    listPromptRuns: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuitePromptRun.findMany({
            where: eq(seoSuitePromptRun.projectId, input.projectId),
            orderBy: [desc(seoSuitePromptRun.createdAt)],
            limit: 20,
        });
    }),
    listTrackedPrompts: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteTrackedPrompt.findMany({
            where: eq(seoSuiteTrackedPrompt.projectId, input.projectId),
            orderBy: [desc(seoSuiteTrackedPrompt.createdAt)],
        });
    }),
    saveTrackedPrompt: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), prompt: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const id = crypto.randomUUID();
        await db.insert(seoSuiteTrackedPrompt).values({
            id,
            projectId: input.projectId,
            prompt: input.prompt.trim(),
            tags: [],
            createdAt: new Date(),
        });
        return { id };
    }),
    // ── Content analysis ──────────────────────────────────────────────
    contentMentions: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keyword: z.string().min(1), limit: z.number().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const [search, summary] = await Promise.all([
            dataForSeoLiveResult("/v3/content_analysis/search/live", [{ keyword: input.keyword, limit: input.limit ?? 30 }], usage),
            dataForSeoLiveResult("/v3/content_analysis/summary/live", [{ keyword: input.keyword }], usage),
        ]);
        return { search, summary };
    }),
    // ── Local & reviews ───────────────────────────────────────────────
    businessListings: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), query: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/business_data/business_listings/search/live", [
            {
                categories: [],
                description: input.query,
                title: input.query,
                location_coordinate: undefined,
                limit: 20,
            },
        ], usage);
        return { items: result };
    }),
    googleReviews: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), placeId: z.string().min(1), depth: z.number().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const envelope = await dataForSeoRequest("/v3/business_data/google/reviews/task_post", {
            method: "POST",
            body: [
                {
                    place_id: input.placeId,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                    depth: input.depth ?? 20,
                },
            ],
            usage,
        });
        return { taskId: envelope.tasks?.[0]?.id ?? null };
    }),
    // ── Tech & WHOIS ──────────────────────────────────────────────────
    domainTechnologies: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/domain_analytics/technologies/domain_technologies/live", [{ target }], usage);
        return result?.[0] ?? null;
    }),
    domainWhois: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const result = await dataForSeoLiveResult("/v3/domain_analytics/whois/overview/live", [{ target }], usage);
        return result?.[0] ?? null;
    }),
    // ── Reports & alerts ──────────────────────────────────────────────
    listAlertRules: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteAlertRule.findMany({
            where: eq(seoSuiteAlertRule.projectId, input.projectId),
        });
    }),
    createAlertRule: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        name: z.string().min(1),
        ruleType: z.string().min(1),
        config: z.record(z.string(), z.unknown()).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const id = crypto.randomUUID();
        await db.insert(seoSuiteAlertRule).values({
            id,
            projectId: input.projectId,
            name: input.name,
            ruleType: input.ruleType,
            config: input.config ?? {},
            enabled: true,
            createdAt: new Date(),
        });
        return { id };
    }),
    setAlertRuleEnabled: seoSuiteProcedure
        .input(z.object({ ruleId: z.string().min(1), enabled: z.boolean() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const rule = await db.query.seoSuiteAlertRule.findFirst({
            where: eq(seoSuiteAlertRule.id, input.ruleId),
            columns: { id: true, projectId: true },
        });
        if (!rule)
            throw new TRPCError({ code: "NOT_FOUND", message: "Alert rule not found." });
        await getProjectOrThrow(user, rule.projectId);
        const [row] = await db
            .update(seoSuiteAlertRule)
            .set({ enabled: input.enabled })
            .where(eq(seoSuiteAlertRule.id, rule.id))
            .returning({ id: seoSuiteAlertRule.id, enabled: seoSuiteAlertRule.enabled });
        return row;
    }),
    listAlertEvents: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteAlertEvent.findMany({
            where: eq(seoSuiteAlertEvent.projectId, input.projectId),
            orderBy: [desc(seoSuiteAlertEvent.createdAt)],
            limit: 50,
        });
    }),
    createReportRun: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        reportType: z.string().min(1),
        title: z.string().min(1),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        return createSeoReport({ project, reportType: input.reportType, title: input.title });
    }),
    listReportRuns: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteReportRun.findMany({
            where: eq(seoSuiteReportRun.projectId, input.projectId),
            orderBy: [desc(seoSuiteReportRun.createdAt)],
            limit: 20,
        });
    }),
    usageSummary: seoSuiteProcedure
        .input(z.object({ projectId: z.string().optional() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        if (input.projectId) {
            await getProjectOrThrow(user, input.projectId);
        }
        else if (!isSeoSuiteAgencyRole(user.role)) {
            throw new TRPCError({ code: "FORBIDDEN", message: "A project is required." });
        }
        const rows = await db.query.seoSuiteVendorUsage.findMany({
            where: input.projectId
                ? eq(seoSuiteVendorUsage.projectId, input.projectId)
                : undefined,
            orderBy: [desc(seoSuiteVendorUsage.createdAt)],
            limit: 100,
        });
        return rows;
    }),
    // ── Historical Data & Trends ──────────────────────────────────────────────
    historicalRankOverview: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional(), days: z.number().optional() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const cacheKey = `historical-rank:${project.locationCode}:${project.languageCode}:${target}`;
        const payload = await getCachedOrFetch({
            projectId: project.id,
            cacheKey,
            endpoint: "/v3/dataforseo_labs/google/historical_rank_overview/live",
            ttlMs: 24 * 60 * 60 * 1000,
            fetch: async () => {
                return dataForSeoLiveResult("/v3/dataforseo_labs/google/historical_rank_overview/live", [
                    {
                        target,
                        location_code: project.locationCode,
                        language_code: project.languageCode,
                        date_from: new Date(Date.now() - (input.days || 90) * 24 * 60 * 60 * 1000)
                            .toISOString()
                            .split("T")[0],
                    },
                ], usage);
            },
        });
        return payload;
    }),
    historicalTraffic: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteHistoricalTraffic.findMany({
            where: eq(seoSuiteHistoricalTraffic.projectId, input.projectId),
            orderBy: [desc(seoSuiteHistoricalTraffic.capturedAt)],
            limit: 90,
        });
    }),
    historicalBacklinks: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        return db.query.seoSuiteHistoricalBacklink.findMany({
            where: eq(seoSuiteHistoricalBacklink.projectId, input.projectId),
            orderBy: [desc(seoSuiteHistoricalBacklink.capturedAt)],
            limit: 90,
        });
    }),
    // ── Advanced Keyword Features ─────────────────────────────────────────────
    bulkKeywordIntent: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keywords: z.array(z.string().min(1)).min(1).max(100) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const payload = await dataForSeoLiveResult("/v3/dataforseo_labs/google/bulk_search_intent/live", [
            {
                keywords: input.keywords,
                location_code: project.locationCode,
                language_code: project.languageCode,
            },
        ], usage);
        // Save to DB
        const { seoSuiteKeywordIntent } = await import("@npanel/db/schema");
        const items = (payload?.[0]?.items || []);
        await db.insert(seoSuiteKeywordIntent).values(items.map((item) => ({
            id: crypto.randomUUID(),
            projectId: project.id,
            keyword: item.keyword || "",
            intent: item.intent || "unknown",
            intentProbability: item.intent_probability || null,
            payload,
        }))).onConflictDoNothing();
        return payload;
    }),
    bulkKeywordDifficulty: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keywords: z.array(z.string().min(1)).min(1).max(1000) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/dataforseo_labs/google/bulk_keyword_difficulty/live", [
            {
                keywords: input.keywords,
                location_code: project.locationCode,
                language_code: project.languageCode,
            },
        ], usage);
    }),
    topSearches: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), limit: z.number().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/dataforseo_labs/google/top_searches/live", [
            {
                location_code: project.locationCode,
                language_code: project.languageCode,
                limit: input.limit || 100,
            },
        ], usage);
    }),
    createKeywordCluster: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        name: z.string().min(1),
        primaryKeyword: z.string().min(1),
        keywords: z.array(z.string()),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteKeywordCluster } = await import("@npanel/db/schema");
        const id = crypto.randomUUID();
        await db.insert(seoSuiteKeywordCluster).values({
            id,
            projectId: input.projectId,
            name: input.name,
            primaryKeyword: input.primaryKeyword,
            keywords: input.keywords,
        });
        return { id };
    }),
    listKeywordClusters: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteKeywordCluster } = await import("@npanel/db/schema");
        return db.query.seoSuiteKeywordCluster.findMany({
            where: eq(seoSuiteKeywordCluster.projectId, input.projectId),
            orderBy: [desc(seoSuiteKeywordCluster.createdAt)],
        });
    }),
    // ── Competitor Deep Dive ──────────────────────────────────────────────────
    trafficEstimation: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), targets: z.array(z.string()).min(1).max(10) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/dataforseo_labs/google/bulk_traffic_estimation/live", [
            {
                targets: input.targets,
                location_code: project.locationCode,
                language_code: project.languageCode,
            },
        ], usage);
    }),
    competitorSnapshot: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), competitor: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const [overview, ranked, pages, categories] = await Promise.all([
            dataForSeoLiveResult("/v3/dataforseo_labs/google/domain_rank_overview/live", [
                {
                    target: input.competitor,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                },
            ], usage),
            dataForSeoLiveResult("/v3/dataforseo_labs/google/ranked_keywords/live", [
                {
                    target: input.competitor,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                    limit: 100,
                },
            ], usage),
            dataForSeoLiveResult("/v3/dataforseo_labs/google/relevant_pages/live", [
                {
                    target: input.competitor,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                    limit: 50,
                },
            ], usage),
            dataForSeoLiveResult("/v3/dataforseo_labs/google/categories_for_domain/live", [
                {
                    target: input.competitor,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                },
            ], usage),
        ]);
        const { seoSuiteCompetitorSnapshot } = await import("@npanel/db/schema");
        const id = crypto.randomUUID();
        await db.insert(seoSuiteCompetitorSnapshot).values({
            id,
            projectId: project.id,
            competitorDomain: input.competitor,
            payload: { overview, ranked, pages, categories },
        });
        return { id, overview, ranked, pages, categories };
    }),
    domainSubdomains: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional(), limit: z.number().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/dataforseo_labs/google/subdomains/live", [
            {
                target,
                location_code: project.locationCode,
                language_code: project.languageCode,
                limit: input.limit || 100,
            },
        ], usage);
    }),
    // ── Content Strategy ──────────────────────────────────────────────────────
    analyzeContentGaps: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), competitors: z.array(z.string()).min(1).max(5) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        // Find keywords competitors rank for but we don't
        const gaps = await dataForSeoLiveResult("/v3/dataforseo_labs/google/keyword_gap/live", [
            {
                target: project.primaryDomain,
                competitors: input.competitors,
                location_code: project.locationCode,
                language_code: project.languageCode,
                limit: 500,
            },
        ], usage);
        return gaps;
    }),
    generateContentBrief: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keyword: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        // Get top ranking pages for the keyword
        const [serpData, relatedKeywords] = await Promise.all([
            dataForSeoLiveResult("/v3/serp/google/organic/live/advanced", [
                {
                    keyword: input.keyword,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                    depth: 10,
                },
            ], usage),
            dataForSeoLiveResult("/v3/dataforseo_labs/google/related_keywords/live", [
                {
                    keyword: input.keyword,
                    location_code: project.locationCode,
                    language_code: project.languageCode,
                    limit: 50,
                },
            ], usage),
        ]);
        const { seoSuiteContentBrief } = await import("@npanel/db/schema");
        const id = crypto.randomUUID();
        await db.insert(seoSuiteContentBrief).values({
            id,
            projectId: project.id,
            keyword: input.keyword,
            payload: { serpData, relatedKeywords },
        });
        return { id, serpData, relatedKeywords };
    }),
    listContentBriefs: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteContentBrief } = await import("@npanel/db/schema");
        return db.query.seoSuiteContentBrief.findMany({
            where: eq(seoSuiteContentBrief.projectId, input.projectId),
            orderBy: [desc(seoSuiteContentBrief.createdAt)],
            limit: 50,
        });
    }),
    // ── Page-Level Analysis ───────────────────────────────────────────────────
    trackPage: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), url: z.string().url() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuitePageTracking } = await import("@npanel/db/schema");
        const id = crypto.randomUUID();
        await db.insert(seoSuitePageTracking).values({
            id,
            projectId: input.projectId,
            url: input.url,
        });
        return { id };
    }),
    listTrackedPages: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuitePageTracking } = await import("@npanel/db/schema");
        return db.query.seoSuitePageTracking.findMany({
            where: eq(seoSuitePageTracking.projectId, input.projectId),
            orderBy: [desc(seoSuitePageTracking.createdAt)],
        });
    }),
    // ── Link Intelligence ─────────────────────────────────────────────────────
    linkVelocity: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const history = await dataForSeoLiveResult("/v3/backlinks/history/live", [
            {
                target,
            },
        ], usage);
        return history;
    }),
    anchorDistribution: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const anchors = await dataForSeoLiveResult("/v3/backlinks/anchors/live", [
            {
                target,
                limit: 1000,
            },
        ], usage);
        return anchors;
    }),
    referringNetworks: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), target: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const target = normalizeDomain(input.target || project.primaryDomain);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/backlinks/referring_networks/live", [
            {
                target,
                limit: 100,
            },
        ], usage);
    }),
    // ── Smart Recommendations ─────────────────────────────────────────────────
    generateRecommendations: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        return refreshSeoRecommendations({
            projectId: project.id,
            teamId: project.teamId,
            domain: project.primaryDomain,
        });
    }),
    listRecommendations: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteRecommendation } = await import("@npanel/db/schema");
        return db.query.seoSuiteRecommendation.findMany({
            where: eq(seoSuiteRecommendation.projectId, input.projectId),
            orderBy: [desc(seoSuiteRecommendation.priority)],
        });
    }),
    dismissRecommendation: seoSuiteProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const { seoSuiteRecommendation } = await import("@npanel/db/schema");
        const recommendation = await db.query.seoSuiteRecommendation.findFirst({
            where: eq(seoSuiteRecommendation.id, input.id),
            columns: { projectId: true },
        });
        if (!recommendation) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Recommendation not found." });
        }
        await getProjectOrThrow(user, recommendation.projectId);
        await db
            .update(seoSuiteRecommendation)
            .set({ dismissed: 1 })
            .where(eq(seoSuiteRecommendation.id, input.id));
        return { success: true };
    }),
    // ── Mobile & App SEO ──────────────────────────────────────────────────────
    appStoreData: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), appId: z.string(), platform: z.enum(["ios", "android"]) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const endpoint = input.platform === "ios"
            ? "/v3/app_data/apple/app_info/task_post"
            : "/v3/app_data/google/app_info/task_post";
        return dataForSeoRequest(endpoint, {
            method: "POST",
            body: [{ app_id: input.appId }],
            usage,
        });
    }),
    mobileVsDesktopRanks: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keywords: z.array(z.string()).min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        const [desktop, mobile] = await Promise.all([
            dataForSeoLiveResult("/v3/serp/google/organic/live/advanced", input.keywords.map((keyword) => ({
                keyword,
                location_code: project.locationCode,
                language_code: project.languageCode,
                device: "desktop",
            })), usage),
            dataForSeoLiveResult("/v3/serp/google/organic/live/advanced", input.keywords.map((keyword) => ({
                keyword,
                location_code: project.locationCode,
                language_code: project.languageCode,
                device: "mobile",
            })), usage),
        ]);
        return { desktop, mobile };
    }),
    // ── E-commerce SEO ────────────────────────────────────────────────────────
    googleShoppingData: seoSuiteProcedure
        .input(z.object({ projectId: z.string(), keyword: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(user, input.projectId);
        const usage = usageWriter({
            projectId: project.id,
            teamId: project.teamId,
            userId: user.id,
        });
        return dataForSeoLiveResult("/v3/merchant/google/products/task_post", [
            {
                keyword: input.keyword,
                location_code: project.locationCode,
                language_code: project.languageCode,
            },
        ], usage);
    }),
    // ── Cost Controls ─────────────────────────────────────────────────────────
    updateBudgetAlert: seoSuiteProcedure
        .input(z.object({
        projectId: z.string(),
        monthlyBudget: z.number().positive(),
        alertThreshold: z.number().min(0).max(1).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteBudgetAlert } = await import("@npanel/db/schema");
        const existing = await db.query.seoSuiteBudgetAlert.findFirst({
            where: eq(seoSuiteBudgetAlert.projectId, input.projectId),
        });
        if (existing) {
            await db
                .update(seoSuiteBudgetAlert)
                .set({
                monthlyBudget: input.monthlyBudget,
                alertThreshold: input.alertThreshold,
            })
                .where(eq(seoSuiteBudgetAlert.projectId, input.projectId));
        }
        else {
            await db.insert(seoSuiteBudgetAlert).values({
                id: crypto.randomUUID(),
                projectId: input.projectId,
                monthlyBudget: input.monthlyBudget,
                alertThreshold: input.alertThreshold || 0.8,
            });
        }
        return { success: true };
    }),
    getBudgetAlert: seoSuiteProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
        const user = getSeoSuiteActor(ctx);
        await getProjectOrThrow(user, input.projectId);
        const { seoSuiteBudgetAlert } = await import("@npanel/db/schema");
        return db.query.seoSuiteBudgetAlert.findFirst({
            where: eq(seoSuiteBudgetAlert.projectId, input.projectId),
        });
    }),
    // ── Automation: recurring workflows, fix proposals, activity ─────────────
    seoWorkspaceOverview: seoSuiteProcedure
        .input(z.object({ projectId: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
        const project = await getProjectOrThrow(getSeoSuiteActor(ctx), input.projectId);
        const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
        const [latestAudit, schedules, fixCounts, openRecs, runStats] = await Promise.all([
            db.query.seoSuiteAuditRun.findFirst({
                where: and(eq(seoSuiteAuditRun.projectId, project.id), eq(seoSuiteAuditRun.status, "completed")),
                orderBy: [desc(seoSuiteAuditRun.completedAt)],
            }),
            db.select().from(workflowSchedule).where(and(eq(workflowSchedule.subjectId, project.id), sql `${workflowSchedule.status} <> 'cancelled'`)),
            db.select({ status: seoFix.status, count: sql `count(*)::int` }).from(seoFix).where(eq(seoFix.projectId, project.id)).groupBy(seoFix.status),
            db
                .select({ count: sql `count(*)::int` })
                .from(seoSuiteRecommendation)
                .where(and(eq(seoSuiteRecommendation.projectId, project.id), eq(seoSuiteRecommendation.dismissed, 0))),
            db
                .select({
                succeeded: sql `count(*) filter (where ${workflowRun.status} = 'succeeded')::int`,
                failed: sql `count(*) filter (where ${workflowRun.status} in ('failed','timed_out'))::int`,
                skipped: sql `count(*) filter (where ${workflowRun.status} = 'skipped')::int`,
                credits: sql `coalesce(sum(${workflowRun.reservedUnits}) filter (where ${workflowRun.status} = 'succeeded'), 0)::int`,
                providerUnits: sql `coalesce(sum(${workflowRun.providerUnits}), 0)::int`,
            })
                .from(workflowRun)
                .where(and(eq(workflowRun.subjectId, project.id), sql `${workflowRun.createdAt} >= ${monthStart}`)),
        ]);
        const active = schedules.filter((s) => s.status === "active" && s.nextRunAt);
        const nextRun = active.sort((a, b) => a.nextRunAt.getTime() - b.nextRunAt.getTime())[0] ?? null;
        return {
            health: latestAudit
                ? { auditRunId: latestAudit.id, score: latestAudit.score, completedAt: latestAudit.completedAt, summary: latestAudit.summary }
                : null,
            schedules: schedules.map((s) => ({ ...s, label: getWorkflowType(s.workflowType)?.label ?? s.workflowType })),
            nextRun: nextRun ? { workflowType: nextRun.workflowType, at: nextRun.nextRunAt } : null,
            findings: openRecs[0]?.count ?? 0,
            fixes: Object.fromEntries(fixCounts.map((f) => [f.status, f.count])),
            thisMonth: runStats[0] ?? { succeeded: 0, failed: 0, skipped: 0, credits: 0, providerUnits: 0 },
            workflowTypes: Object.values(WORKFLOW_TYPES).map((w) => ({ type: w.type, label: w.label, credits: w.credits, cadences: w.cadences, defaultCadence: w.defaultCadence })),
        };
    }),
    listWorkflowRuns: seoSuiteProcedure
        .input(z.object({ projectId: z.string().min(1), limit: z.number().int().min(1).max(100).optional() }))
        .query(async ({ ctx, input }) => {
        const project = await getProjectOrThrow(getSeoSuiteActor(ctx), input.projectId);
        return db
            .select()
            .from(workflowRun)
            .where(eq(workflowRun.subjectId, project.id))
            .orderBy(desc(workflowRun.createdAt))
            .limit(input.limit ?? 30);
    }),
    upsertWorkflowSchedule: seoSuiteProcedure
        .input(z.object({
        projectId: z.string().min(1),
        workflowType: z.string().min(1),
        cadence: z.string().min(1),
        timezone: z.string().min(1).max(64).optional(),
        runHour: z.number().int().min(0).max(23).optional(),
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(actor, input.projectId);
        if (!project.teamId)
            throw new TRPCError({ code: "BAD_REQUEST", message: "Assign this project to a team before scheduling work." });
        return withWorkflowErrors(() => upsertWorkflowSchedule({
            teamId: project.teamId,
            projectId: project.id,
            workflowType: input.workflowType,
            cadence: input.cadence,
            timezone: input.timezone,
            runHour: input.runHour,
            actor: automationActor(actor),
        }));
    }),
    setWorkflowScheduleState: seoSuiteProcedure
        .input(z.object({ scheduleId: z.string().min(1), action: z.enum(["pause", "resume", "cancel"]), reason: z.string().max(300).optional() }))
        .mutation(async ({ ctx, input }) => {
        const actor = getSeoSuiteActor(ctx);
        const schedule = await withWorkflowErrors(() => loadSchedule(input.scheduleId));
        await getProjectOrThrow(actor, schedule.subjectId);
        return withWorkflowErrors(() => setScheduleState({ scheduleId: schedule.id, action: input.action, reason: input.reason ?? null, actor: automationActor(actor) }));
    }),
    /** Queues one run now through the same checks, credits and worker as a scheduled run. */
    runWorkflowNow: seoSuiteProcedure
        .input(z.object({ projectId: z.string().min(1), workflowType: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const actor = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(actor, input.projectId);
        if (!project.teamId)
            throw new TRPCError({ code: "BAD_REQUEST", message: "Assign this project to a team first." });
        const run = await withWorkflowErrors(() => requestManualRun({ teamId: project.teamId, projectId: project.id, workflowType: input.workflowType, actor: automationActor(actor) }));
        await dispatchDueWorkflows({ limit: 5 }).catch((error) => console.error("[seo-suite] dispatch after manual run failed", error));
        return run;
    }),
    listSeoFixes: seoSuiteProcedure
        .input(z.object({ projectId: z.string().min(1), status: z.enum(["open", "all"]).optional() }))
        .query(async ({ ctx, input }) => {
        const project = await getProjectOrThrow(getSeoSuiteActor(ctx), input.projectId);
        return db
            .select()
            .from(seoFix)
            .where(and(eq(seoFix.projectId, project.id), input.status === "all" ? undefined : inArray(seoFix.status, [...SEO_FIX_OPEN_STATUSES])))
            .orderBy(desc(seoFix.updatedAt))
            .limit(200);
    }),
    decideSeoFix: seoSuiteProcedure
        .input(z.object({ fixId: z.string().min(1), decision: z.enum(["accept", "reject"]), note: z.string().max(500).optional() }))
        .mutation(async ({ ctx, input }) => {
        const actor = getSeoSuiteActor(ctx);
        await getProjectOrThrow(actor, await withWorkflowErrors(() => getFixProject(input.fixId)));
        return withWorkflowErrors(() => decideSeoFix({ fixId: input.fixId, decision: input.decision, note: input.note ?? null, actor: automationActor(actor) }));
    }),
    editSeoFixProposal: seoSuiteProcedure
        .input(z.object({ fixId: z.string().min(1), proposedValue: z.string().min(1).max(300) }))
        .mutation(async ({ ctx, input }) => {
        const actor = getSeoSuiteActor(ctx);
        const project = await getProjectOrThrow(actor, await withWorkflowErrors(() => getFixProject(input.fixId)));
        const profile = await loadProfileForTeam(project.teamId);
        return withWorkflowErrors(() => editSeoFixProposal({ fixId: input.fixId, proposedValue: input.proposedValue, bannedClaims: profile?.bannedClaims ?? [], actor: automationActor(actor) }));
    }),
    /** Who did what on this project's automation: schedules, runs and fix decisions. */
    listAutomationActivity: seoSuiteProcedure
        .input(z.object({ projectId: z.string().min(1), limit: z.number().int().min(1).max(200).optional() }))
        .query(async ({ ctx, input }) => {
        const project = await getProjectOrThrow(getSeoSuiteActor(ctx), input.projectId);
        return db
            .select({
            id: automationEvent.id,
            subjectType: automationEvent.subjectType,
            subjectId: automationEvent.subjectId,
            actorKind: automationEvent.actorKind,
            actorName: userTable.name,
            event: automationEvent.event,
            message: automationEvent.message,
            data: automationEvent.data,
            createdAt: automationEvent.createdAt,
        })
            .from(automationEvent)
            .leftJoin(userTable, eq(userTable.id, automationEvent.actorId))
            .where(or(and(eq(automationEvent.subjectType, "seo_project"), eq(automationEvent.subjectId, project.id)), and(eq(automationEvent.subjectType, "workflow_schedule"), inArray(automationEvent.subjectId, db.select({ id: workflowSchedule.id }).from(workflowSchedule).where(eq(workflowSchedule.subjectId, project.id)))), and(eq(automationEvent.subjectType, "workflow_run"), inArray(automationEvent.subjectId, db.select({ id: workflowRun.id }).from(workflowRun).where(eq(workflowRun.subjectId, project.id)))), and(eq(automationEvent.subjectType, "seo_fix"), inArray(automationEvent.subjectId, db.select({ id: seoFix.id }).from(seoFix).where(eq(seoFix.projectId, project.id))))))
            .orderBy(desc(automationEvent.createdAt))
            .limit(input.limit ?? 50);
    }),
});
function automationActor(actor) {
    return isSeoSuiteAgencyRole(actor.role) ? { kind: "staff", userId: actor.id } : { kind: "user", userId: actor.id };
}
async function withWorkflowErrors(fn) {
    try {
        return await fn();
    }
    catch (error) {
        if (error instanceof WorkflowError || error instanceof SeoFixError) {
            throw new TRPCError({ code: error.code, message: error.message });
        }
        throw error;
    }
}
