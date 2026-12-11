/**
 * Pure SEO Suite entitlement rules: customer-callable procedures, credit costs per paid lookup and
 * allowance arithmetic. No database access, so they can be unit tested and shared.
 */
/** Active (non-archived) SEO projects a team may create; one project per website. */
export const SEO_SUITE_WEBSITES_USAGE_KIND = "seo_suite_websites";
/** Rank-tracked keywords across all of a team's SEO projects. */
export const SEO_TRACKED_KEYWORDS_USAGE_KIND = "seo_tracked_keywords";
/** Monthly SEO data credits for customer-run paid lookups. */
export const SEO_DATA_CREDITS_USAGE_KIND = "seo_data_credits";

export const SEO_CREDIT_RESERVE_ACTION = "SEO_CREDIT_RESERVE";
export const SEO_CREDIT_REFUND_ACTION = "SEO_CREDIT_REFUND";

/** Procedures customers may call. Everything else in the SEO Suite stays staff-only. */
export const SEO_SUITE_CUSTOMER_PROCEDURES: ReadonlySet<string> = new Set([
  "listProjects",
  "getProject",
  "createProject",
  "updateProject",
  "archiveProject",
  "latestDomainSnapshot",
  "latestBacklinkSnapshot",
  "listKeywordLists",
  "createKeywordList",
  "listSavedKeywords",
  "saveKeywords",
  "deleteSavedKeyword",
  "getRankTracker",
  "addRankKeywords",
  "updateRankTracker",
  "listRankResults",
  "listAuditRuns",
  "getAuditRun",
  "listAiEntities",
  "upsertAiEntities",
  "latestAiMentionSnapshot",
  "listPromptRuns",
  "listTrackedPrompts",
  "saveTrackedPrompt",
  "listAlertRules",
  "createAlertRule",
  "setAlertRuleEnabled",
  "listAlertEvents",
  "listReportRuns",
  "createReportRun",
  "teamUsage",
  "listKeywordClusters",
  "listContentBriefs",
  "listTrackedPages",
  "listRecommendations",
  "dismissRecommendation",
  // Automation: runs reserve credits in the workflow executor, not here.
  "seoWorkspaceOverview",
  "listWorkflowRuns",
  "upsertWorkflowSchedule",
  "setWorkflowScheduleState",
  "runWorkflowNow",
  "listSeoFixes",
  "decideSeoFix",
  "editSeoFixProposal",
  "listAutomationActivity",
  // Paid lookups: also need SEO data credits (see SEO_SUITE_DATA_CREDIT_COSTS).
  "keywordResearch",
  "keywordOverview",
  "domainOverview",
  "competitorsDomain",
  "keywordGap",
  "backlinksSummary",
  "backlinksList",
  "linkGap",
  "serpLive",
  "runRankCheck",
  "startAudit",
  "instantPageAudit",
  "refreshAiVisibility",
  "runPromptExplorer",
]);

/**
 * Credits per customer-run paid lookup. One credit is roughly US$0.01 of worst-case DataForSEO cost
 * for the request (published pay-as-you-go rates, Nov 2026), rounded up. Actual vendor cost per call
 * is logged in seo_suite_vendor_usage, so these weights can be recalibrated from real usage.
 * Pending commercial approval together with the per-plan monthly allowance; until a plan grants
 * SEO data credits, customers cannot run paid lookups.
 */
export const SEO_SUITE_DATA_CREDIT_COSTS: Readonly<Record<string, number>> = {
  keywordResearch: 4,
  keywordOverview: 2,
  domainOverview: 3,
  competitorsDomain: 2,
  keywordGap: 5,
  backlinksSummary: 3,
  backlinksList: 6,
  linkGap: 3,
  serpLive: 1,
  runRankCheck: 15,
  startAudit: 10,
  instantPageAudit: 1,
  refreshAiVisibility: 10,
  runPromptExplorer: 5,
};

export function seoSuiteProcedureName(path: string): string {
  return path.startsWith("seoSuite.") ? path.slice("seoSuite.".length) : path;
}

/** null = unlimited; a missing or unparsable value grants nothing. */
export function parseUsageLimit(value: string | null | undefined): number | null {
  if (value == null) return 0;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "unlimited") return null;
  const n = Number.parseFloat(trimmed);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Start of the monthly billing period containing `now`, anchored on the subscription date. */
export function billingPeriodStart(anchor: Date | null | undefined, now: Date): Date {
  if (!anchor) return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const at = (year: number, month: number) => {
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(
      Date.UTC(
        year,
        month,
        Math.min(anchor.getUTCDate(), lastDay),
        anchor.getUTCHours(),
        anchor.getUTCMinutes(),
        anchor.getUTCSeconds(),
      ),
    );
  };
  const candidate = at(now.getUTCFullYear(), now.getUTCMonth());
  if (candidate.getTime() <= now.getTime()) return candidate;
  const prevMonth = now.getUTCMonth() === 0 ? 11 : now.getUTCMonth() - 1;
  const prevYear = now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
  return at(prevYear, prevMonth);
}

export function hasCreditsFor(limit: number | null, used: number, cost: number): boolean {
  return limit === null || used + cost <= limit;
}
