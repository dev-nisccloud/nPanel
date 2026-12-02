import { randomUUID } from "node:crypto";
import { and, desc, eq, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { seoSuiteAuditIssue, seoSuiteAuditRun, seoSuiteContentGap, seoSuiteRecommendation } from "@npanel/db/schema/seo-suite";
import { getBusinessProfile } from "./business-profile-service";
import type { BusinessProfileData } from "./business-profile-rules";
import { buildSeoRecommendations } from "./seo-recommendations";

/** Replaces open recommendations for one project. Dismissed ones are kept. */
export async function refreshSeoRecommendations(input: { projectId: string; teamId: string | null; domain: string }) {
  let profile: BusinessProfileData | null = null;
  if (input.teamId) {
    try {
      const loaded = await getBusinessProfile(input.teamId);
      profile = loaded.version > 0 ? loaded : null;
    } catch (e) {
      console.warn("[seo] business profile unavailable", e instanceof Error ? e.message : e);
    }
  }

  const [latestAudit] = await db
    .select({ id: seoSuiteAuditRun.id })
    .from(seoSuiteAuditRun)
    .where(and(eq(seoSuiteAuditRun.projectId, input.projectId), eq(seoSuiteAuditRun.status, "completed")))
    .orderBy(desc(seoSuiteAuditRun.completedAt))
    .limit(1);
  const auditIssues = latestAudit
    ? await db
        .select({
          title: seoSuiteAuditIssue.title,
          severity: seoSuiteAuditIssue.severity,
          category: seoSuiteAuditIssue.category,
          url: seoSuiteAuditIssue.url,
        })
        .from(seoSuiteAuditIssue)
        .where(eq(seoSuiteAuditIssue.auditRunId, latestAudit.id))
        .limit(200)
    : [];
  const contentGaps = await db
    .select({
      keyword: seoSuiteContentGap.keyword,
      searchVolume: seoSuiteContentGap.searchVolume,
      opportunity: seoSuiteContentGap.opportunity,
    })
    .from(seoSuiteContentGap)
    .where(eq(seoSuiteContentGap.projectId, input.projectId))
    .orderBy(desc(seoSuiteContentGap.createdAt))
    .limit(20);

  const drafts = buildSeoRecommendations({ domain: input.domain, profile, auditIssues, contentGaps });
  await db
    .delete(seoSuiteRecommendation)
    .where(and(eq(seoSuiteRecommendation.projectId, input.projectId), sql`${seoSuiteRecommendation.dismissed} = 0`));
  const rows = drafts.map((d) => ({ id: randomUUID(), projectId: input.projectId, ...d }));
  await db.insert(seoSuiteRecommendation).values(rows);
  return rows;
}
