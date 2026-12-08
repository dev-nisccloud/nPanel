import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray, sql } from "@npanel/db";
import { db } from "@npanel/db";
import {
  seoSuiteAiMentionSnapshot,
  seoSuiteAuditIssue,
  seoSuiteAuditPage,
  seoSuiteAuditRun,
  seoSuiteContentGap,
  seoSuiteProject,
  seoSuiteRankKeyword,
  seoSuiteRankResult,
  seoSuiteRecommendation,
} from "@npanel/db/schema/seo-suite";
import { getBusinessProfile } from "./business-profile-service";
import type { BusinessProfileData } from "./business-profile-rules";
import { pageFacts, type AuditPageFacts } from "./seo-fix-rules";
import { buildSeoRecommendations, type RecommendationInput, type SearchConsolePage } from "./seo-recommendations";
import { countMentions } from "./seo-suite-jobs";

export async function loadProfileForTeam(teamId: string | null): Promise<BusinessProfileData | null> {
  if (!teamId) return null;
  try {
    const loaded = await getBusinessProfile(teamId);
    return loaded.version > 0 ? loaded : null;
  } catch (e) {
    console.warn("[seo] business profile unavailable", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Search Console pages for the last 28 days, or why there are none. */
export async function loadSearchConsolePages(gscSiteId: string | null): Promise<NonNullable<RecommendationInput["searchConsole"]>> {
  if (!gscSiteId) return { state: "not_connected", pages: [] };
  try {
    const { GoogleSearchConsoleClient } = await import("./google-search-console-client");
    const end = new Date(Date.now() - 2 * 86_400_000);
    const start = new Date(end.getTime() - 28 * 86_400_000);
    const rows = await new GoogleSearchConsoleClient().getTopPages(gscSiteId, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10), 200);
    const pages: SearchConsolePage[] = rows
      .filter((r) => typeof r.keys?.[0] === "string")
      .map((r) => ({
        page: r.keys![0]!,
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        ctr: r.ctr ?? 0,
        position: r.position ?? 0,
      }));
    return { state: pages.length ? "present" : "empty", pages };
  } catch (e) {
    return { state: "error", pages: [], error: e instanceof Error ? e.message.slice(0, 200) : "Search Console request failed" };
  }
}

async function completedAudits(projectId: string) {
  return db
    .select({ id: seoSuiteAuditRun.id, completedAt: seoSuiteAuditRun.completedAt })
    .from(seoSuiteAuditRun)
    .where(and(eq(seoSuiteAuditRun.projectId, projectId), eq(seoSuiteAuditRun.status, "completed")))
    .orderBy(desc(seoSuiteAuditRun.completedAt))
    .limit(2);
}

export async function loadAuditPages(auditRunId: string): Promise<AuditPageFacts[]> {
  const rows = await db
    .select({ url: seoSuiteAuditPage.url, statusCode: seoSuiteAuditPage.statusCode, score: seoSuiteAuditPage.score, metrics: seoSuiteAuditPage.metrics })
    .from(seoSuiteAuditPage)
    .where(eq(seoSuiteAuditPage.auditRunId, auditRunId))
    .limit(500);
  return rows.filter((r) => r.url).map(pageFacts);
}

async function rankEvidence(projectId: string): Promise<NonNullable<RecommendationInput["rank"]>> {
  const keywords = await db
    .select({ id: seoSuiteRankKeyword.id, keyword: seoSuiteRankKeyword.keyword })
    .from(seoSuiteRankKeyword)
    .where(eq(seoSuiteRankKeyword.projectId, projectId))
    .limit(200);
  if (!keywords.length) return { tracked: 0, keywords: [] };
  const results = await db
    .select({ rankKeywordId: seoSuiteRankResult.rankKeywordId, rank: seoSuiteRankResult.rankAbsolute, checkedAt: seoSuiteRankResult.checkedAt })
    .from(seoSuiteRankResult)
    .where(inArray(seoSuiteRankResult.rankKeywordId, keywords.map((k) => k.id)))
    .orderBy(desc(seoSuiteRankResult.checkedAt))
    .limit(2000);
  const byKeyword = new Map<string, typeof results>();
  for (const r of results) {
    const list = byKeyword.get(r.rankKeywordId) ?? [];
    if (list.length < 2) list.push(r);
    byKeyword.set(r.rankKeywordId, list);
  }
  return {
    tracked: keywords.length,
    keywords: keywords.map((k) => {
      const [latest, previous] = byKeyword.get(k.id) ?? [];
      return { keyword: k.keyword, latest: latest?.rank ?? null, previous: previous ? previous.rank : null, checkedAt: latest?.checkedAt ?? null };
    }),
  };
}

async function aiEvidence(projectId: string): Promise<NonNullable<RecommendationInput["aiVisibility"]>> {
  const [snap] = await db
    .select({ payload: seoSuiteAiMentionSnapshot.payload, capturedAt: seoSuiteAiMentionSnapshot.capturedAt })
    .from(seoSuiteAiMentionSnapshot)
    .where(eq(seoSuiteAiMentionSnapshot.projectId, projectId))
    .orderBy(desc(seoSuiteAiMentionSnapshot.capturedAt))
    .limit(1);
  if (!snap) return { state: "missing", mentions: null, capturedAt: null };
  const mentions = countMentions(snap.payload);
  return { state: mentions == null ? "error" : mentions > 0 ? "present" : "empty", mentions, capturedAt: snap.capturedAt };
}

/** Replaces open recommendations for one project. Dismissed ones are kept. */
export async function refreshSeoRecommendations(input: {
  projectId: string;
  teamId: string | null;
  domain: string;
  gscSiteId?: string | null;
  searchConsole?: RecommendationInput["searchConsole"];
}) {
  const profile = await loadProfileForTeam(input.teamId);
  const gscSiteId =
    input.gscSiteId !== undefined
      ? input.gscSiteId
      : ((await db.query.seoSuiteProject.findFirst({ where: eq(seoSuiteProject.id, input.projectId), columns: { gscSiteId: true } }))?.gscSiteId ?? null);

  const [latestAudit, previousAudit] = await completedAudits(input.projectId);
  const issueRows = (auditRunId: string) =>
    db
      .select({ title: seoSuiteAuditIssue.title, severity: seoSuiteAuditIssue.severity, category: seoSuiteAuditIssue.category, url: seoSuiteAuditIssue.url })
      .from(seoSuiteAuditIssue)
      .where(eq(seoSuiteAuditIssue.auditRunId, auditRunId))
      .limit(200);
  const auditIssues = latestAudit ? await issueRows(latestAudit.id) : [];
  const previousIssueTitles = previousAudit ? (await issueRows(previousAudit.id)).map((i) => i.title) : null;
  const pages = latestAudit ? await loadAuditPages(latestAudit.id) : [];

  const contentGaps = await db
    .select({ keyword: seoSuiteContentGap.keyword, searchVolume: seoSuiteContentGap.searchVolume, opportunity: seoSuiteContentGap.opportunity })
    .from(seoSuiteContentGap)
    .where(eq(seoSuiteContentGap.projectId, input.projectId))
    .orderBy(desc(seoSuiteContentGap.createdAt))
    .limit(20);

  const [rank, aiVisibility, searchConsole] = await Promise.all([
    rankEvidence(input.projectId),
    aiEvidence(input.projectId),
    input.searchConsole ? Promise.resolve(input.searchConsole) : loadSearchConsolePages(gscSiteId),
  ]);

  const drafts = buildSeoRecommendations({
    domain: input.domain,
    profile,
    auditIssues,
    contentGaps,
    audit: latestAudit ? { id: latestAudit.id, completedAt: latestAudit.completedAt, pages, previousIssueTitles } : null,
    rank,
    searchConsole,
    aiVisibility,
  });
  const rows = drafts.map((d) => ({
    id: randomUUID(),
    projectId: input.projectId,
    type: d.type,
    category: d.category,
    title: d.title,
    description: d.description,
    impact: d.impact,
    effort: d.effort,
    priority: d.priority,
    metadata: d.metadata,
    pageUrl: d.pageUrl ?? null,
    evidence: d.evidence ?? null,
    businessRelevance: d.businessRelevance ?? null,
    proposedImprovement: d.proposedImprovement ?? null,
    automationEligibility: d.automationEligibility ?? "manual",
    status: "open",
    sourceAuditRunId: latestAudit?.id ?? null,
  }));
  await db.transaction(async (tx) => {
    await tx
      .delete(seoSuiteRecommendation)
      .where(and(eq(seoSuiteRecommendation.projectId, input.projectId), sql`${seoSuiteRecommendation.dismissed} = 0`));
    if (rows.length) await tx.insert(seoSuiteRecommendation).values(rows);
  });
  return rows;
}
