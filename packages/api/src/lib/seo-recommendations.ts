import { missingEssentials, type BusinessProfileData } from "./business-profile-rules";
import { auditCheckCategory, auditCheckLabel } from "./seo-audit-labels";
import { buildFixDrafts, fixKindLabel, type AuditPageFacts } from "./seo-fix-rules";

/**
 * SEO recommendations from data already stored for the project. Counts, volumes and claims come
 * from the audit, rank checks, Search Console, AI visibility snapshots, content gaps and business
 * profile. Nothing here calls a model or invents a number. Each source is reported as present,
 * empty (checked, nothing found) or missing (never collected), so "no data" is never read as
 * "no problem".
 */

export type SeoRecommendationDraft = {
  type: "quick_win" | "opportunity" | "anomaly" | "task";
  category: "keyword" | "content" | "technical" | "link" | "local";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  effort: "high" | "medium" | "low";
  priority: number;
  metadata: Record<string, unknown>;
  pageUrl?: string | null;
  evidence?: Record<string, unknown>;
  businessRelevance?: string | null;
  proposedImprovement?: string | null;
  automationEligibility?: "fix_object" | "manual" | "not_applicable";
};

export type SourceState = "present" | "empty" | "missing" | "not_connected" | "error";

export type SearchConsolePage = { page: string; clicks: number; impressions: number; ctr: number; position: number };

export type RecommendationInput = {
  domain: string;
  profile: BusinessProfileData | null;
  auditIssues: Array<{ title: string; severity: string; category: string; url: string | null }>;
  contentGaps: Array<{ keyword: string; searchVolume: number | null; opportunity: string | null }>;
  audit?: { id: string; completedAt: Date | null; pages: AuditPageFacts[]; previousIssueTitles: string[] | null } | null;
  rank?: {
    tracked: number;
    keywords: Array<{ keyword: string; latest: number | null; previous: number | null; checkedAt: Date | null }>;
  } | null;
  searchConsole?: { state: SourceState; pages: SearchConsolePage[]; error?: string } | null;
  aiVisibility?: { state: SourceState; mentions: number | null; capturedAt: Date | null } | null;
};

const CATEGORIES = new Set(["keyword", "content", "technical", "link", "local"]);

function categoryOf(value: string | null | undefined): SeoRecommendationDraft["category"] {
  const v = (value ?? "").toLowerCase();
  return CATEGORIES.has(v) ? (v as SeoRecommendationDraft["category"]) : "technical";
}

function impactOf(severity: string): SeoRecommendationDraft["impact"] {
  const v = severity.toLowerCase();
  if (v === "error" || v === "critical" || v === "high") return "high";
  if (v === "low" || v === "info" || v === "notice") return "low";
  return "medium";
}

function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
}

/** Ties a page or keyword to the saved services and areas, or says that it could not. */
export function businessRelevance(target: string, profile: BusinessProfileData | null): string {
  if (!profile) return "No business profile is saved, so relevance to the business was not assessed.";
  let haystack = target.toLowerCase();
  try {
    haystack = decodeURIComponent(new URL(target).pathname).toLowerCase().replace(/[-_/]+/g, " ");
  } catch {
    /* a keyword, not a URL */
  }
  const service = profile.services.find((s) => words(s.name).some((w) => haystack.includes(w)));
  if (service) return `Relates to the saved service "${service.name}".`;
  const area = profile.serviceAreas.find((a) => a.trim() && haystack.includes(a.trim().toLowerCase()));
  if (area) return `Mentions the saved service area "${area}".`;
  if (target.endsWith("/") && /^https?:\/\/[^/]+\/$/.test(target)) return "The home page: the first page most visitors and search engines read.";
  return "No saved service or service area matches this page.";
}

function sourceSummary(input: RecommendationInput) {
  const profile = input.profile && input.profile.version > 0 ? input.profile : null;
  return {
    audit: input.audit
      ? { state: "present" as SourceState, auditRunId: input.audit.id, completedAt: input.audit.completedAt, pages: input.audit.pages.length }
      : { state: (input.auditIssues.length ? "present" : "missing") as SourceState },
    rankTracking: input.rank
      ? { state: (input.rank.keywords.some((k) => k.checkedAt) ? "present" : input.rank.tracked ? "empty" : "missing") as SourceState, tracked: input.rank.tracked }
      : { state: "missing" as SourceState },
    searchConsole: input.searchConsole
      ? { state: input.searchConsole.state, pages: input.searchConsole.pages.length }
      : { state: "missing" as SourceState },
    aiVisibility: input.aiVisibility ?? { state: "missing" as SourceState, mentions: null, capturedAt: null },
    businessProfile: profile ? { state: "present" as SourceState, version: profile.version } : { state: "missing" as SourceState },
  };
}

export function buildSeoRecommendations(input: RecommendationInput): SeoRecommendationDraft[] {
  const drafts: SeoRecommendationDraft[] = [];
  const profile = input.profile && input.profile.version > 0 ? input.profile : null;
  const services = profile?.services.map((s) => s.name).filter(Boolean) ?? [];
  const banned = profile?.bannedClaims ?? [];
  const sources = sourceSummary(input);
  const previous = input.audit?.previousIssueTitles ? new Set(input.audit.previousIssueTitles.map((t) => auditCheckLabel(t).toLowerCase())) : null;

  const impactRank = { high: 0, medium: 1, low: 2 };
  const groups = new Map<string, { title: string; severity: string; category: string; urls: string[]; count: number }>();
  for (const issue of input.auditIssues) {
    if (!issue.title.trim()) continue;
    const title = auditCheckLabel(issue.title);
    const key = title.toLowerCase();
    const category = CATEGORIES.has(issue.category.toLowerCase()) ? issue.category : auditCheckCategory(issue.title);
    const group = groups.get(key) ?? { title, severity: issue.severity, category, urls: [], count: 0 };
    group.count += 1;
    if (impactRank[impactOf(issue.severity)] < impactRank[impactOf(group.severity)]) group.severity = issue.severity;
    if (issue.url && group.urls.length < 3 && !group.urls.includes(issue.url)) group.urls.push(issue.url);
    groups.set(key, group);
  }
  const auditGroups = [...groups.values()]
    .sort((a, b) => impactRank[impactOf(a.severity)] - impactRank[impactOf(b.severity)] || b.count - a.count)
    .slice(0, 5);
  for (const group of auditGroups) {
    const impact = impactOf(group.severity);
    const count = group.count;
    const isNew = previous ? !previous.has(group.title.toLowerCase()) : null;
    drafts.push({
      type: impact === "high" || isNew ? "anomaly" : "quick_win",
      category: categoryOf(group.category),
      title: clip(group.title, 180),
      description: clip(
        `Stored audit: ${count} ${count === 1 ? "page" : "pages"}.${group.urls.length ? ` Examples: ${group.urls.join(", ")}.` : ""} Review these pages. This count is from the latest completed audit only.${isNew ? " New since the previous audit." : ""}`,
        600,
      ),
      impact,
      effort: "medium",
      priority: (impact === "high" ? 90 : impact === "low" ? 50 : 70) + (isNew ? 5 : 0),
      metadata: { source: "audit_issue", pages: count },
      pageUrl: group.urls[0] ?? null,
      evidence: { sources, finding: { title: group.title, severity: group.severity, occurrences: count, examples: group.urls, newSincePreviousAudit: isNew } },
      businessRelevance: group.urls[0] ? businessRelevance(group.urls[0], profile) : null,
      proposedImprovement: "Correct the issue on the listed pages, then run the next audit to confirm it is gone.",
      automationEligibility: "manual",
    });
  }

  // Page-level title and description work, ordered by Search Console impressions when connected.
  if (input.audit?.pages.length) {
    const gscByPage = new Map((input.searchConsole?.pages ?? []).map((p) => [p.page.replace(/\/$/, ""), p]));
    const candidates = input.audit.pages
      .map((page) => {
        const gsc = gscByPage.get(page.url.replace(/\/$/, "")) ?? null;
        return { page, gsc, fixes: buildFixDrafts({ auditRunId: input.audit!.id, page, profile, searchConsole: gsc, peerPages: input.audit!.pages }) };
      })
      .filter((c) => c.fixes.some((f) => f.fixType !== "image_alt"))
      .sort((a, b) => (b.gsc?.impressions ?? -1) - (a.gsc?.impressions ?? -1) || (a.page.score ?? 101) - (b.page.score ?? 101))
      .slice(0, 5);
    for (const c of candidates) {
      const kinds = c.fixes.filter((f) => f.fixType !== "image_alt");
      const gscLine = c.gsc
        ? ` Search Console, last 28 days: ${c.gsc.impressions} impressions, ${c.gsc.clicks} clicks, average position ${c.gsc.position.toFixed(1)}.`
        : input.searchConsole?.state === "present"
          ? " Search Console has no rows for this page in the last 28 days."
          : "";
      drafts.push({
        type: "quick_win",
        category: "technical",
        title: clip(`Fix ${kinds.map((k) => fixKindLabel(k.fixType)).join(" and ")} on ${c.page.url}`, 180),
        description: clip(`Audit findings on this page: ${kinds.map((k) => k.finding.replace(/_/g, " ")).join(", ")}.${gscLine}`, 600),
        impact: c.gsc && c.gsc.impressions >= 100 ? "high" : "medium",
        effort: "low",
        priority: c.gsc && c.gsc.impressions >= 100 ? 88 : 72,
        metadata: { source: "audit_page", findings: kinds.map((k) => k.finding) },
        pageUrl: c.page.url,
        evidence: { sources, page: { url: c.page.url, statusCode: c.page.statusCode, score: c.page.score, title: c.page.title, description: c.page.description }, searchConsole: c.gsc },
        businessRelevance: businessRelevance(c.page.url, profile),
        proposedImprovement: "Review the proposed fix for this page in Proposed fixes, accept it or edit it, then update the page.",
        automationEligibility: "fix_object",
      });
    }
  }

  // Pages Google shows often but people rarely click.
  if (input.searchConsole?.state === "present") {
    const lowCtr = input.searchConsole.pages
      .filter((p) => p.impressions >= 100 && p.position <= 10 && p.ctr < 0.02)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 3);
    for (const p of lowCtr) {
      if (drafts.some((d) => d.pageUrl?.replace(/\/$/, "") === p.page.replace(/\/$/, ""))) continue;
      drafts.push({
        type: "opportunity",
        category: "content",
        title: clip(`Shown often, clicked rarely: ${p.page}`, 180),
        description: clip(
          `Search Console, last 28 days: ${p.impressions} impressions, ${p.clicks} clicks (${(p.ctr * 100).toFixed(1)}% click rate) at average position ${p.position.toFixed(1)}. The title and description are what people see in results.`,
          600,
        ),
        impact: "high",
        effort: "low",
        priority: 86,
        metadata: { source: "search_console" },
        pageUrl: p.page,
        evidence: { sources, searchConsole: p },
        businessRelevance: businessRelevance(p.page, profile),
        proposedImprovement: "Rewrite the title and meta description so they match what searchers are looking for on this page.",
        automationEligibility: "fix_object",
      });
    }
  }

  // Rank changes between the last two checks.
  if (input.rank) {
    const drops = input.rank.keywords
      .filter((k) => k.previous != null && (k.latest == null || k.latest - k.previous >= 3))
      .sort((a, b) => (b.latest ?? 101) - (b.previous ?? 0) - ((a.latest ?? 101) - (a.previous ?? 0)))
      .slice(0, 3);
    for (const k of drops) {
      drafts.push({
        type: "anomaly",
        category: "keyword",
        title: clip(`Ranking dropped: ${k.keyword}`, 180),
        description: clip(
          k.latest == null
            ? `Was position ${k.previous} at the previous check and is not in the top 20 at the latest check.`
            : `Moved from position ${k.previous} to ${k.latest} between the last two checks.`,
          400,
        ),
        impact: "high",
        effort: "medium",
        priority: 84,
        metadata: { source: "rank_tracking", keyword: k.keyword },
        evidence: { sources, rank: k },
        businessRelevance: businessRelevance(k.keyword, profile),
        proposedImprovement: "Check the page that ranked for this keyword for recent changes, and compare it with the pages now above it.",
        automationEligibility: "manual",
      });
    }
  }

  if (input.aiVisibility?.state === "empty") {
    drafts.push({
      type: "opportunity",
      category: "content",
      title: "Not found in AI answers for the tracked names",
      description: clip(
        `The latest AI visibility check${input.aiVisibility.capturedAt ? ` (${input.aiVisibility.capturedAt.toISOString().slice(0, 10)})` : ""} found no mentions of ${input.domain} or its tracked names.`,
        400,
      ),
      impact: "medium",
      effort: "high",
      priority: 62,
      metadata: { source: "ai_visibility" },
      evidence: { sources },
      businessRelevance: profile ? "AI assistants answer questions about the saved services; being absent means the business is not suggested." : null,
      proposedImprovement: "Publish clear pages for each saved service, with the business name, service area and contact details, so assistants can cite them.",
      automationEligibility: "manual",
    });
  }

  const gaps = [...input.contentGaps]
    .filter((g) => g.keyword.trim())
    .sort((a, b) => (b.searchVolume ?? -1) - (a.searchVolume ?? -1))
    .slice(0, 3);
  for (const gap of gaps) {
    const volume = typeof gap.searchVolume === "number" ? ` Stored search volume: ${gap.searchVolume}.` : "";
    const voice = profile?.voice ? ` Voice: ${profile.voice}` : "";
    const serviceLine = services.length ? ` Saved services to write from: ${services.join(", ")}.` : "";
    const bannedLine = banned.length ? ` Do not claim or imply: ${banned.join("; ")}.` : "";
    drafts.push({
      type: "opportunity",
      category: "content",
      title: clip(`Content gap: ${gap.keyword.trim()}`, 180),
      description: clip(
        `This keyword is in the stored content gaps for ${input.domain}.${volume}${serviceLine}${voice}${bannedLine} Do not add prices, awards or results that are not in the business profile.`,
        800,
      ),
      impact: gap.opportunity === "high" ? "high" : gap.opportunity === "low" ? "low" : "medium",
      effort: "high",
      priority: gap.opportunity === "high" ? 75 : 60,
      metadata: {
        source: "content_gap",
        keyword: gap.keyword.trim(),
        searchVolume: gap.searchVolume,
        businessProfileVersion: profile?.version ?? null,
      },
      evidence: { sources, contentGap: gap },
      businessRelevance: businessRelevance(gap.keyword, profile),
      proposedImprovement: "Write a page for this topic from the saved services, in the saved voice.",
      automationEligibility: "manual",
    });
  }

  if (profile) {
    const missing = missingEssentials(profile);
    if (missing.length) {
      drafts.push({
        type: "task",
        category: "content",
        title: "Complete the business profile",
        description: clip(
          `SEO copy for ${input.domain} is missing: ${missing.join(", ")}. Add them in Settings > Business Profile so later recommendations stay tied to the business.`,
          500,
        ),
        impact: "medium",
        effort: "low",
        priority: 65,
        metadata: { source: "business_profile", version: profile.version, missing },
        evidence: { sources, missing },
        businessRelevance: "Recommendations and proposed fixes only use facts from the profile.",
        proposedImprovement: `Add: ${missing.join(", ")}.`,
        automationEligibility: "not_applicable",
      });
    }
    if (banned.length) {
      drafts.push({
        type: "task",
        category: "content",
        title: "Keep these claims out of titles, meta and page copy",
        description: clip(`The business profile says never to claim or imply: ${banned.join("; ")}.`, 800),
        impact: "high",
        effort: "low",
        priority: 85,
        metadata: { source: "business_profile", version: profile.version },
        evidence: { sources, bannedClaims: banned },
        businessRelevance: "Set by the business in its profile.",
        proposedImprovement: "Check page titles, descriptions and copy for these phrases and remove them.",
        automationEligibility: "not_applicable",
      });
    }
  }

  if (drafts.length === 0) {
    drafts.push({
      type: "task",
      category: "technical",
      title: "No audit or content-gap data stored yet",
      description: `Run a site audit for ${input.domain}, and save a business profile, before generating recommendations. Nothing was invented in place of that data.`,
      impact: "low",
      effort: "low",
      priority: 40,
      metadata: { source: "none" },
      evidence: { sources },
      businessRelevance: null,
      proposedImprovement: "Turn on a recurring website audit.",
      automationEligibility: "not_applicable",
    });
  }

  return drafts.sort((a, b) => b.priority - a.priority).slice(0, 12);
}
