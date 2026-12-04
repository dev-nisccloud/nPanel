import { describe, expect, test } from "bun:test";
import { EMPTY_BUSINESS_PROFILE, type BusinessProfileData } from "./business-profile-rules";
import { buildFixDrafts, findingResolved, pageFacts, shortenAtWord } from "./seo-fix-rules";
import { buildSeoRecommendations } from "./seo-recommendations";

const profile: BusinessProfileData = {
  ...EMPTY_BUSINESS_PROFILE,
  businessName: "Acme Plumbing",
  services: [{ name: "Leak repair" }],
  serviceAreas: ["Nairobi"],
  bannedClaims: ["cheapest"],
  version: 3,
};

function page(meta: Record<string, unknown>, checks: Record<string, boolean> = {}, url = "https://acme.example/leak-repair") {
  return pageFacts({ url, statusCode: 200, score: 70, metrics: { meta, checks } });
}

describe("SEO fix drafts", () => {
  test("a long title is shortened at a word boundary without new words", () => {
    const title = "Leak repair in Nairobi for homes, offices and apartment blocks with same week visits";
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: page({ title }, { title_too_long: true }), profile });
    expect(fix!.fixType).toBe("page_title");
    expect(fix!.status).toBe("proposed");
    expect(fix!.proposedValue!.length).toBeLessThanOrEqual(60);
    expect(title.startsWith(fix!.proposedValue!)).toBe(true);
    expect(fix!.currentValue).toBe(title);
    expect(fix!.evidence.auditRunId).toBe("a1");
  });

  test("a shortened title does not end on a joining word or an orphan after one", () => {
    expect(shortenAtWord("Acme Plumbing Nairobi emergency leak repair and blocked drain specialists for homes", 60, 15)).toBe(
      "Acme Plumbing Nairobi emergency leak repair",
    );
    expect(shortenAtWord("Plumbers in Nairobi for leaks, drains and water heaters at home", 30, 15)).toBe("Plumbers in Nairobi for leaks");
  });

  test("a missing title is built from the heading and the saved business name", () => {
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: page({ htags: { h1: ["Leak repair"] } }, { no_title: true }), profile });
    expect(fix!.proposedValue).toBe("Leak repair | Acme Plumbing");
  });

  test("no heading means needs_input, not an invented title", () => {
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: page({}, { no_title: true }), profile: null });
    expect(fix!.status).toBe("needs_input");
    expect(fix!.proposedValue).toBeNull();
  });

  test("a banned claim blocks the proposal", () => {
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: page({ htags: { h1: ["The cheapest leak repair"] } }, { no_title: true }), profile });
    expect(fix!.status).toBe("needs_input");
    expect(String(fix!.evidence.note)).toContain("cheapest");
  });

  test("missing description and image alt text need input", () => {
    const fixes = buildFixDrafts({
      auditRunId: "a1",
      page: page({ title: "Leak repair in Nairobi | Acme Plumbing" }, { no_description: true, no_image_alt: true }),
      profile,
    });
    expect(fixes.map((f) => [f.fixType, f.status])).toEqual([
      ["meta_description", "needs_input"],
      ["image_alt", "needs_input"],
    ]);
  });

  test("home page titles are medium risk; broken pages get no fixes", () => {
    const [home] = buildFixDrafts({ auditRunId: "a1", page: page({ htags: { h1: ["Acme"] } }, { no_title: true }, "https://acme.example/"), profile });
    expect(home!.risk).toBe("medium");
    const broken = pageFacts({ url: "https://acme.example/x", statusCode: 404, score: null, metrics: { checks: { no_title: true } } });
    expect(buildFixDrafts({ auditRunId: "a1", page: broken, profile })).toEqual([]);
  });

  test("a later audit without the finding resolves the fix", () => {
    const fixed = page({ title: "Leak repair in Nairobi homes and offices | Acme" });
    expect(findingResolved("page_title", "title_too_long", fixed)).toBe(true);
    expect(findingResolved("page_title", "no_title", page({}, { no_title: true }))).toBe(false);
  });

  test("shortenAtWord refuses to leave a stub", () => {
    expect(shortenAtWord("Supercalifragilisticexpialidocious-and-more", 10, 15)).toBeNull();
  });
});

describe("recommendation evidence", () => {
  test("missing sources are reported as missing, not as no problem", () => {
    const [rec] = buildSeoRecommendations({ domain: "acme.example", profile: null, auditIssues: [], contentGaps: [] });
    const sources = rec!.evidence!.sources as Record<string, { state: string }>;
    expect(sources.searchConsole!.state).toBe("missing");
    expect(sources.rankTracking!.state).toBe("missing");
    expect(sources.audit!.state).toBe("missing");
  });

  test("page fixes are ordered by Search Console impressions and tied to a service", () => {
    const pages = [
      page({ title: "x" }, { title_too_short: true }, "https://acme.example/about"),
      page({ htags: { h1: ["Leak repair"] } }, { no_title: true }, "https://acme.example/leak-repair"),
    ];
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile,
      auditIssues: [],
      contentGaps: [],
      audit: { id: "a1", completedAt: new Date(), pages, previousIssueTitles: [] },
      searchConsole: {
        state: "present",
        pages: [{ page: "https://acme.example/leak-repair", clicks: 2, impressions: 900, ctr: 0.002, position: 6 }],
      },
    });
    const pageRecs = recs.filter((r) => r.metadata.source === "audit_page");
    expect(pageRecs[0]!.pageUrl).toBe("https://acme.example/leak-repair");
    expect(pageRecs[0]!.automationEligibility).toBe("fix_object");
    expect(pageRecs[0]!.businessRelevance).toContain("Leak repair");
    expect(recs.some((r) => r.metadata.source === "search_console" && r.pageUrl?.includes("leak-repair"))).toBe(false);
  });

  test("rank drops and new audit issues are flagged from stored checks", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile,
      auditIssues: [{ title: "broken links", severity: "warning", category: "links", url: null }],
      contentGaps: [],
      audit: { id: "a2", completedAt: new Date(), pages: [], previousIssueTitles: ["no image alt"] },
      rank: { tracked: 2, keywords: [{ keyword: "leak repair nairobi", latest: 9, previous: 3, checkedAt: new Date() }] },
    });
    expect(recs.find((r) => r.title === "Broken links")!.description).toContain("New since the previous audit");
    expect(recs.find((r) => r.metadata.source === "rank_tracking")!.description).toContain("from position 3 to 9");
  });

  test("an issue stored under its old raw title is not reported as new", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile,
      auditIssues: [{ title: "Images without alt text", severity: "warning", category: "no", url: null }],
      contentGaps: [],
      audit: { id: "a3", completedAt: new Date(), pages: [], previousIssueTitles: ["no image alt"] },
    });
    const rec = recs.find((r) => r.metadata.source === "audit_issue")!;
    expect(rec.title).toBe("Images without alt text");
    expect(rec.description).not.toContain("New since the previous audit");
  });
});
