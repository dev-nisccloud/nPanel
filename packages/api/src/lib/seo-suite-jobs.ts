import * as crypto from "crypto";
import { and, desc, eq, ne } from "@npanel/db";
import { db } from "@npanel/db";
import {
  seoSuiteAiEntity,
  seoSuiteAiMentionSnapshot,
  seoSuiteAuditIssue,
  seoSuiteAuditPage,
  seoSuiteAuditRun,
  seoSuiteBacklinkSnapshot,
  seoSuiteDomainSnapshot,
  seoSuiteProject,
  seoSuiteRankKeyword,
  seoSuiteRankResult,
  seoSuiteRankTracker,
  seoSuiteReportRun,
  seoSuiteVendorUsage,
} from "@npanel/db/schema/seo-suite";
import {
  dataForSeoLiveResult,
  dataForSeoRequest,
  normalizeDomain,
  type DataForSEOUsageContext,
} from "./dataforseo-client";
import { auditCheckCategory, auditCheckLabel } from "./seo-audit-labels";

export type SeoUsageScope = {
  projectId?: string | null;
  teamId?: string | null;
  userId?: string | null;
  /** Tags each vendor usage row so a workflow run can total what it consumed. */
  workflowRunId?: string | null;
};

export function seoUsageWriter(ctx: SeoUsageScope): DataForSEOUsageContext {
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
        meta: ctx.workflowRunId ? { ...(info.meta ?? {}), workflowRunId: ctx.workflowRunId } : (info.meta ?? null),
        createdAt: new Date(),
      });
    },
  };
}

function nextRunAt(schedule: string, from = new Date()): Date {
  const d = new Date(from);
  if (schedule === "daily") d.setDate(d.getDate() + 1);
  else if (schedule === "every_3_days") d.setDate(d.getDate() + 3);
  else d.setDate(d.getDate() + 7);
  return d;
}

export async function processSeoSuiteRankTracker(input: {
  trackerId: string;
  projectId: string;
  userId?: string;
  workflowRunId?: string;
}): Promise<{ checked: number; keywords: number; failed: number }> {
  const tracker = await db.query.seoSuiteRankTracker.findFirst({
    where: and(eq(seoSuiteRankTracker.id, input.trackerId), eq(seoSuiteRankTracker.projectId, input.projectId)),
  });
  const project = await db.query.seoSuiteProject.findFirst({
    where: eq(seoSuiteProject.id, input.projectId),
  });
  if (!tracker || !project) return { checked: 0, keywords: 0, failed: 0 };

  const keywords = await db.query.seoSuiteRankKeyword.findMany({
    where: eq(seoSuiteRankKeyword.trackerId, tracker.id),
  });
  const usage = seoUsageWriter({
    projectId: project.id,
    teamId: project.teamId,
    userId: input.userId,
    workflowRunId: input.workflowRunId,
  });
  let checked = 0;
  let failed = 0;

  for (const kw of keywords) {
    try {
      const result = await dataForSeoLiveResult<Record<string, unknown>>(
        "/v3/serp/google/organic/live/advanced",
        [
          {
            keyword: kw.keyword,
            location_code: tracker.locationCode,
            language_code: tracker.languageCode,
            device: tracker.device,
            depth: 20,
          },
        ],
        usage,
      );
      const serp = (result?.[0] ?? null) as {
        items?: Array<Record<string, unknown>>;
        item_types?: string[];
      } | null;
      const items = Array.isArray(serp?.items) ? serp.items : [];
      const features = Array.isArray(serp?.item_types)
        ? (serp.item_types as string[])
        : items.map((i) => String(i.type ?? "")).filter(Boolean);
      const aiOverview = features.includes("ai_overview") || items.some((i) => i.type === "ai_overview");

      const match = items.find((i) => {
        if (i.type !== "organic") return false;
        const domain = String(i.domain ?? "").toLowerCase();
        return domain.includes(project.primaryDomain) || String(i.url ?? "").includes(project.primaryDomain);
      }) as
        | { rank_absolute?: number; rank_group?: number; url?: string }
        | undefined;

      await db.insert(seoSuiteRankResult).values({
        id: crypto.randomUUID(),
        rankKeywordId: kw.id,
        projectId: project.id,
        checkedAt: new Date(),
        rankAbsolute: match?.rank_absolute ?? null,
        rankGroup: match?.rank_group ?? null,
        url: match?.url ?? null,
        serpFeatures: features,
        aiOverview,
        serpSnapshot: { items: items.slice(0, 20) },
      });
      checked += 1;
    } catch (err) {
      failed += 1;
      console.error(`[seo-suite] rank check failed for ${kw.keyword}:`, err);
    }
  }

  await db
    .update(seoSuiteRankTracker)
    .set({
      lastRunAt: new Date(),
      nextRunAt: nextRunAt(tracker.schedule),
      updatedAt: new Date(),
    })
    .where(eq(seoSuiteRankTracker.id, tracker.id));

  return { checked, keywords: keywords.length, failed };
}

type AuditSummary = {
  page_metrics?: { onpage_score?: number; checks?: Record<string, number> };
  crawl_progress?: string;
};

/** Starts the vendor crawl for a pending audit run. Idempotent: a run that has a task id is left alone. */
export async function startSeoSuiteAudit(input: {
  auditRunId: string;
  projectId: string;
  userId?: string;
  teamId?: string | null;
  workflowRunId?: string;
}): Promise<{ taskId: string }> {
  const run = await db.query.seoSuiteAuditRun.findFirst({
    where: and(eq(seoSuiteAuditRun.id, input.auditRunId), eq(seoSuiteAuditRun.projectId, input.projectId)),
  });
  if (!run) throw new Error("Audit run not found");
  if (run.vendorTaskId) return { taskId: run.vendorTaskId };
  const usage = seoUsageWriter({ ...input });

  await db
    .update(seoSuiteAuditRun)
    .set({ status: "running", startedAt: new Date() })
    .where(eq(seoSuiteAuditRun.id, run.id));

  const post = await dataForSeoRequest<{ tasks?: Array<{ id?: string }> }>("/v3/on_page/task_post", {
    method: "POST",
    body: [
      {
        target: run.targetUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        max_crawl_pages: run.maxPages,
        enable_javascript: true,
        load_resources: true,
      },
    ],
    usage,
  });
  const taskId = post.tasks?.[0]?.id;
  if (!taskId) throw new Error("No On-Page task id returned");
  await db.update(seoSuiteAuditRun).set({ vendorTaskId: taskId }).where(eq(seoSuiteAuditRun.id, run.id));
  return { taskId };
}

/**
 * Reads the crawl result once. Issues and pages are stored, and the run marked completed, only when
 * the vendor reports the crawl finished; otherwise the run stays running and `done` is false.
 */
export async function collectSeoSuiteAuditResults(input: {
  auditRunId: string;
  projectId: string;
  userId?: string;
  teamId?: string | null;
  workflowRunId?: string;
}): Promise<{ done: boolean; score: number | null; issues: number; pages: number }> {
  const run = await db.query.seoSuiteAuditRun.findFirst({
    where: and(eq(seoSuiteAuditRun.id, input.auditRunId), eq(seoSuiteAuditRun.projectId, input.projectId)),
  });
  if (!run?.vendorTaskId) throw new Error("Audit has not been started");
  if (run.status === "completed") return { done: true, score: run.score, issues: 0, pages: 0 };
  const usage = seoUsageWriter({ ...input });

  const sum = await dataForSeoRequest<{ tasks?: Array<{ result?: unknown[] }> }>(
    `/v3/on_page/summary/${run.vendorTaskId}`,
    { method: "GET", usage },
  );
  const summary = (sum.tasks?.[0]?.result?.[0] ?? null) as AuditSummary | null;
  const finished = summary != null && (summary.crawl_progress == null || summary.crawl_progress === "finished");
  if (!finished) return { done: false, score: null, issues: 0, pages: 0 };

  const score = typeof summary.page_metrics?.onpage_score === "number" ? Math.round(summary.page_metrics.onpage_score) : null;
  const checks = summary.page_metrics?.checks ?? {};
  const issues = Object.entries(checks)
    .filter(([, count]) => typeof count === "number" && count > 0)
    .slice(0, 50)
    .map(([key, count]) => ({
      id: crypto.randomUUID(),
      auditRunId: run.id,
      projectId: input.projectId,
      category: auditCheckCategory(key),
      severity: Number(count) > 10 ? "error" : "warning",
      title: auditCheckLabel(key),
      description: `${count} ${count === 1 ? "page" : "pages"} affected`,
      url: null as string | null,
      evidence: { count },
    }));

  let pageItems: Array<Record<string, unknown>> = [];
  try {
    const pagesResp = await dataForSeoRequest<{
      tasks?: Array<{ result?: Array<{ items?: Array<Record<string, unknown>> }> }>;
    }>("/v3/on_page/pages", { method: "POST", body: [{ id: run.vendorTaskId, limit: 100 }], usage });
    pageItems = pagesResp.tasks?.[0]?.result?.[0]?.items ?? [];
  } catch (err) {
    console.warn("[seo-suite] audit pages fetch failed:", err);
  }

  const stored = await db.transaction(async (tx) => {
    const [claimed] = await tx
      .update(seoSuiteAuditRun)
      .set({ status: "completed", score, summary, completedAt: new Date(), errorMessage: null })
      .where(and(eq(seoSuiteAuditRun.id, run.id), ne(seoSuiteAuditRun.status, "completed")))
      .returning({ id: seoSuiteAuditRun.id });
    if (!claimed) return false;
    if (issues.length) await tx.insert(seoSuiteAuditIssue).values(issues);
    if (pageItems.length) {
      await tx.insert(seoSuiteAuditPage).values(
        pageItems.map((p) => ({
          id: crypto.randomUUID(),
          auditRunId: run.id,
          projectId: input.projectId,
          url: String(p.url ?? ""),
          statusCode: typeof p.status_code === "number" ? p.status_code : null,
          score: typeof p.onpage_score === "number" ? Math.round(p.onpage_score) : null,
          metrics: p,
        })),
      );
    }
    return true;
  });
  return { done: true, score, issues: stored ? issues.length : 0, pages: stored ? pageItems.length : 0 };
}

export async function markSeoSuiteAuditFailed(auditRunId: string, message: string) {
  await db
    .update(seoSuiteAuditRun)
    .set({ status: "failed", errorMessage: message, completedAt: new Date() })
    .where(and(eq(seoSuiteAuditRun.id, auditRunId), ne(seoSuiteAuditRun.status, "completed")));
}

/** Manual audits: start the crawl and poll briefly; a slow crawl finishes later on refresh. */
export async function processSeoSuiteAuditRun(input: {
  auditRunId: string;
  projectId: string;
  userId?: string;
}): Promise<{ ok: boolean }> {
  try {
    await startSeoSuiteAudit(input);
    for (let i = 0; i < 9; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      try {
        const r = await collectSeoSuiteAuditResults(input);
        if (r.done) break;
      } catch {
        // keep polling
      }
    }
    return { ok: true };
  } catch (err) {
    await markSeoSuiteAuditFailed(input.auditRunId, err instanceof Error ? err.message : "Audit failed");
    throw err;
  }
}

/** One AI visibility capture for the project's tracked names, stored as a snapshot. */
export async function captureAiVisibility(input: {
  project: { id: string; teamId: string | null; primaryDomain: string; locationCode: number; languageCode: string };
  platform?: "google" | "chat_gpt";
  userId?: string;
  workflowRunId?: string;
}): Promise<{ snapshotId: string; items: unknown; mentions: number | null }> {
  const { project } = input;
  const usage = seoUsageWriter({ projectId: project.id, teamId: project.teamId, userId: input.userId, workflowRunId: input.workflowRunId });
  const entities = await db.query.seoSuiteAiEntity.findMany({ where: eq(seoSuiteAiEntity.projectId, project.id) });
  const targets =
    entities.length > 0
      ? entities.map((e) => (e.entityType === "domain" ? { domain: normalizeDomain(e.value) } : { keyword: e.value }))
      : [{ domain: project.primaryDomain }];

  const result = await dataForSeoLiveResult(
    "/v3/ai_optimization/llm_mentions/search_mentions/live",
    [{ target: targets, platform: input.platform, location_code: project.locationCode, language_code: project.languageCode, limit: 50 }],
    usage,
  );
  const snapshotId = crypto.randomUUID();
  await db.insert(seoSuiteAiMentionSnapshot).values({
    id: snapshotId,
    projectId: project.id,
    platform: input.platform ?? "all",
    payload: result,
    capturedAt: new Date(),
  });
  return { snapshotId, items: result, mentions: countMentions(result) };
}

/** Mentions in a stored LLM-mentions payload; null when the shape is not recognised. */
export function countMentions(payload: unknown): number | null {
  const first = Array.isArray(payload) ? payload[0] : null;
  if (!first || typeof first !== "object") return Array.isArray(payload) ? 0 : null;
  const f = first as { total_count?: unknown; items?: unknown };
  if (typeof f.total_count === "number") return f.total_count;
  if (Array.isArray(f.items)) return f.items.length;
  return null;
}

/** Builds and stores a report from stored snapshots only. */
export async function createSeoReport(input: {
  project: { id: string; name: string; primaryDomain: string; locationName: string };
  reportType: string;
  title: string;
  extra?: Record<string, unknown>;
}): Promise<{ id: string; payload: Record<string, unknown> }> {
  const { project } = input;
  const [domainSnap, backlinkSnap, latestAudit, aiSnap] = await Promise.all([
    db.query.seoSuiteDomainSnapshot.findFirst({
      where: eq(seoSuiteDomainSnapshot.projectId, project.id),
      orderBy: [desc(seoSuiteDomainSnapshot.capturedAt)],
    }),
    db.query.seoSuiteBacklinkSnapshot.findFirst({
      where: eq(seoSuiteBacklinkSnapshot.projectId, project.id),
      orderBy: [desc(seoSuiteBacklinkSnapshot.capturedAt)],
    }),
    db.query.seoSuiteAuditRun.findFirst({
      where: eq(seoSuiteAuditRun.projectId, project.id),
      orderBy: [desc(seoSuiteAuditRun.createdAt)],
    }),
    db.query.seoSuiteAiMentionSnapshot.findFirst({
      where: eq(seoSuiteAiMentionSnapshot.projectId, project.id),
      orderBy: [desc(seoSuiteAiMentionSnapshot.capturedAt)],
    }),
  ]);
  const id = crypto.randomUUID();
  const payload = {
    project: { name: project.name, domain: project.primaryDomain, location: project.locationName },
    domain: domainSnap?.payload ?? null,
    backlinks: backlinkSnap?.summary ?? null,
    audit: latestAudit ? { score: latestAudit.score, status: latestAudit.status, summary: latestAudit.summary } : null,
    ai: aiSnap?.payload ?? null,
    ...input.extra,
    generatedAt: new Date().toISOString(),
  };
  await db.insert(seoSuiteReportRun).values({
    id,
    projectId: project.id,
    reportType: input.reportType,
    title: input.title,
    payload,
    createdAt: new Date(),
  });
  return { id, payload };
}
