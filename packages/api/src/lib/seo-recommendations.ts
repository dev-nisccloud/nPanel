import { missingEssentials, type BusinessProfileData } from "./business-profile-rules";

/**
 * SEO recommendations from data already stored for the project. Counts, volumes and claims come
 * from the audit, content gaps and business profile. Nothing here calls a model or invents a number.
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

export function buildSeoRecommendations(input: {
  domain: string;
  profile: BusinessProfileData | null;
  auditIssues: Array<{ title: string; severity: string; category: string; url: string | null }>;
  contentGaps: Array<{ keyword: string; searchVolume: number | null; opportunity: string | null }>;
}): SeoRecommendationDraft[] {
  const drafts: SeoRecommendationDraft[] = [];
  const profile = input.profile && input.profile.version > 0 ? input.profile : null;
  const services = profile?.services.map((s) => s.name).filter(Boolean) ?? [];
  const banned = profile?.bannedClaims ?? [];

  const impactRank = { high: 0, medium: 1, low: 2 };
  const groups = new Map<string, { title: string; severity: string; category: string; urls: string[]; count: number }>();
  for (const issue of input.auditIssues) {
    const title = issue.title.trim();
    if (!title) continue;
    const key = title.toLowerCase();
    const group = groups.get(key) ?? { title, severity: issue.severity, category: issue.category, urls: [], count: 0 };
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
    drafts.push({
      type: impact === "high" ? "anomaly" : "quick_win",
      category: categoryOf(group.category),
      title: clip(group.title, 180),
      description: clip(
        `Stored audit: ${count} ${count === 1 ? "page" : "pages"}.${group.urls.length ? ` Examples: ${group.urls.join(", ")}.` : ""} Review these pages. This count is from the latest completed audit only.`,
        600,
      ),
      impact,
      effort: "medium",
      priority: impact === "high" ? 90 : impact === "low" ? 50 : 70,
      metadata: { source: "audit_issue", pages: count },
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
    });
  }

  return drafts.sort((a, b) => b.priority - a.priority).slice(0, 8);
}
