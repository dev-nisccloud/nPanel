import { describe, expect, test } from "bun:test";
import { EMPTY_BUSINESS_PROFILE, type BusinessProfileData } from "./business-profile-rules";
import { absoluteHttpUrl, buildFixDrafts, findingResolved, pageFacts, sameSite, shortenAtWord } from "./seo-fix-rules";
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

  test("home page titles are medium risk; an error page asks for an address and nothing else", () => {
    const [home] = buildFixDrafts({ auditRunId: "a1", page: page({ htags: { h1: ["Acme"] } }, { no_title: true }, "https://acme.example/"), profile });
    expect(home!.risk).toBe("medium");
    const broken = pageFacts({ url: "https://acme.example/x", statusCode: 404, score: null, metrics: { checks: { no_title: true } } });
    const fixes = buildFixDrafts({ auditRunId: "a1", page: broken, profile });
    expect(fixes.map((f) => f.fixType)).toEqual(["broken_page"]);
    expect(fixes[0]?.finding).toBe("is_4xx_code");
    expect(fixes[0]?.proposedValue).toBeNull();
    expect(findingResolved("broken_page", "is_4xx_code", page({ title: "Leak repair in Nairobi | Acme Plumbing" }))).toBe(true);
  });

  test("a missing heading reuses the page title and adds no words", () => {
    const title = "Leak repair in Nairobi | Acme Plumbing";
    const description = "Leak repair for homes and offices in Nairobi, with a visit booked around the job.";
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: page({ title, description }, { no_h1_tag: true }), profile });
    expect(fix!.fixType).toBe("page_h1");
    expect(fix!.status).toBe("proposed");
    expect(fix!.proposedValue).toBe(title);
    expect(fix!.currentValue).toBeNull();
    expect(String(fix!.evidence.note)).toContain("No words were added");
  });

  test("a missing heading with no title needs wording, and a page that has a heading is left alone", () => {
    const missing = buildFixDrafts({ auditRunId: "a1", page: page({}, { no_h1_tag: true }), profile: null }).find((f) => f.fixType === "page_h1");
    expect(missing?.status).toBe("needs_input");
    expect(missing?.proposedValue).toBeNull();
    const titled = buildFixDrafts({ auditRunId: "a1", page: page({ title: "Leak repair", htags: { h1: ["Leak repair"] } }), profile });
    expect(titled.some((f) => f.fixType === "page_h1")).toBe(false);
  });

  test("a banned claim in the title blocks the heading proposal", () => {
    const description = "Planned leak repair for homes and offices in Nairobi, booked around the job.";
    const [fix] = buildFixDrafts({
      auditRunId: "a1",
      page: page({ title: "The cheapest leak repair in Nairobi", description }, { no_h1_tag: true }),
      profile,
    });
    expect(fix!.status).toBe("needs_input");
    expect(String(fix!.evidence.note)).toContain("cheapest");
  });

  test("a later audit without the finding resolves the fix", () => {
    const fixed = page({ title: "Leak repair in Nairobi homes and offices | Acme" });
    expect(findingResolved("page_title", "title_too_long", fixed)).toBe(true);
    expect(findingResolved("page_title", "no_title", page({}, { no_title: true }))).toBe(false);
    expect(findingResolved("page_h1", "no_h1_tag", page({ title: "Leak repair" }, { no_h1_tag: true }))).toBe(false);
    expect(findingResolved("page_h1", "no_h1_tag", page({ title: "Leak repair", htags: { h1: ["Leak repair"] } }))).toBe(true);
  });

  test("a same-site redirect proposes the address the server already sent", () => {
    const facts = pageFacts({
      url: "https://acme.example/old",
      statusCode: 301,
      score: 10,
      metrics: { location: "https://www.acme.example/new", checks: { is_redirect: true }, meta: { title: "Old" } },
    });
    const [fix] = buildFixDrafts({ auditRunId: "a1", page: facts, profile });
    expect(fix!.fixType).toBe("redirect");
    expect(fix!.status).toBe("proposed");
    expect(fix!.proposedValue).toBe("https://www.acme.example/new");
    expect(fix!.currentValue).toBe("https://acme.example/old");
  });

  test("a redirect chain, another site, or a missing target is not proposed", () => {
    const chain = pageFacts({
      url: "https://acme.example/old",
      statusCode: 301,
      score: 10,
      metrics: { location: "https://acme.example/mid", checks: { redirect_chain: true, is_redirect: true } },
    });
    const other = pageFacts({
      url: "https://acme.example/out",
      statusCode: 302,
      score: 10,
      metrics: { location: "https://elsewhere.example/landing", checks: { is_redirect: true } },
    });
    const missing = pageFacts({
      url: "https://acme.example/gone",
      statusCode: 301,
      score: 10,
      metrics: { checks: { is_redirect: true } },
    });
    expect(buildFixDrafts({ auditRunId: "a1", page: chain, profile })[0]!.status).toBe("needs_input");
    expect(buildFixDrafts({ auditRunId: "a1", page: chain, profile })[0]!.proposedValue).toBeNull();
    expect(buildFixDrafts({ auditRunId: "a1", page: other, profile })[0]!.proposedValue).toBeNull();
    expect(String(buildFixDrafts({ auditRunId: "a1", page: other, profile })[0]!.evidence.note)).toContain("different site");
    expect(buildFixDrafts({ auditRunId: "a1", page: missing, profile })[0]!.proposedValue).toBeNull();
    expect(absoluteHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sameSite("https://acme.example/a", "https://www.acme.example/b")).toBe(true);
  });

  test("a page nothing links to asks which page should link to it", () => {
    const title = "Leak repair in Nairobi | Acme Plumbing";
    const description = "Leak repair for homes and offices in Nairobi, with a visit booked around the job.";
    const fixes = buildFixDrafts({
      auditRunId: "a1",
      page: page({ title, description }, { is_orphan_page: true }),
      profile,
    });
    const link = fixes.find((f) => f.fixType === "internal_link");
    expect(link?.status).toBe("needs_input");
    expect(link?.proposedValue).toBeNull();
    expect(findingResolved("internal_link", "is_orphan_page", page({ title, description }))).toBe(true);
    const redirect = pageFacts({
      url: "https://acme.example/old",
      statusCode: 200,
      score: 70,
      metrics: { location: "https://acme.example/new" },
    });
    expect(findingResolved("redirect", "is_redirect", redirect)).toBe(true);
  });

  test("an HTTP page proposes the same address with HTTPS", () => {
    const facts = pageFacts({
      url: "http://acme.example/leak-repair?ref=ad",
      statusCode: 200,
      score: 40,
      metrics: { checks: { is_http: true }, meta: { title: "Leak repair in Nairobi | Acme Plumbing", description: "Leak repair for homes and offices in Nairobi, with a visit booked around the job." } },
    });
    const fix = buildFixDrafts({ auditRunId: "a1", page: facts, profile }).find((f) => f.fixType === "https");
    expect(fix?.status).toBe("proposed");
    expect(fix?.proposedValue).toBe("http://acme.example/leak-repair?ref=ad".replace("http:", "https:"));
    expect(fix?.currentValue).toBe("http://acme.example/leak-repair?ref=ad");
    const home = pageFacts({
      url: "http://acme.example/",
      statusCode: 200,
      score: 40,
      metrics: { checks: { is_http: true } },
    });
    expect(buildFixDrafts({ auditRunId: "a1", page: home, profile }).find((f) => f.fixType === "https")?.risk).toBe("medium");
    expect(findingResolved("https", "is_http", page({ title: "Leak repair in Nairobi | Acme Plumbing" }))).toBe(true);
  });

  test("a bad canonical asks for an address and does not invent one", () => {
    const facts = pageFacts({
      url: "https://acme.example/leak-repair",
      statusCode: 200,
      score: 40,
      metrics: { checks: { canonical_to_broken: true }, meta: { canonical: "https://acme.example/old-leak" } },
    });
    const fix = buildFixDrafts({ auditRunId: "a1", page: facts, profile }).find((f) => f.fixType === "canonical");
    expect(fix?.status).toBe("needs_input");
    expect(fix?.proposedValue).toBeNull();
    expect(fix?.currentValue).toBe("https://acme.example/old-leak");
    expect(String(fix?.evidence.note)).toContain("returns an error");
    expect(buildFixDrafts({ auditRunId: "a1", page: page({ title: "Leak repair in Nairobi | Acme Plumbing" }), profile }).some((f) => f.fixType === "canonical")).toBe(false);
    expect(findingResolved("canonical", "canonical_to_broken", page({ title: "Leak repair" }))).toBe(true);
  });

  test("a canonical chain asks for one address and does not invent it", () => {
    const facts = pageFacts({
      url: "https://acme.example/leak-repair",
      statusCode: 200,
      score: 40,
      metrics: { checks: { canonical_chain: true }, meta: { canonical: "https://acme.example/services", title: "Leak repair in Nairobi | Acme Plumbing", description: "Leak repair for homes and offices in Nairobi, with a visit booked around the job." } },
    });
    const fix = buildFixDrafts({ auditRunId: "a1", page: facts, profile }).find((f) => f.fixType === "canonical");
    expect(fix?.finding).toBe("canonical_chain");
    expect(fix?.status).toBe("needs_input");
    expect(fix?.proposedValue).toBeNull();
    expect(fix?.currentValue).toBe("https://acme.example/services");
    expect(String(fix?.evidence.note)).toContain("whose own canonical points somewhere else");
    const both = pageFacts({
      url: "https://acme.example/leak-repair",
      statusCode: 200,
      score: 40,
      metrics: { checks: { canonical_chain: true, canonical_to_broken: true }, meta: { canonical: "https://acme.example/old-leak" } },
    });
    expect(buildFixDrafts({ auditRunId: "a1", page: both, profile }).find((f) => f.fixType === "canonical")?.finding).toBe("canonical_to_broken");
    expect(findingResolved("canonical", "canonical_chain", facts)).toBe(false);
    expect(findingResolved("canonical", "canonical_chain", page({ title: "Leak repair in Nairobi | Acme Plumbing" }))).toBe(true);
  });

  test("a title used on two pages is named and not rewritten", () => {
    const title = "Leak repair in Nairobi | Acme Plumbing";
    const description = "Leak repair for homes and offices in Nairobi, with a visit booked around the job.";
    const first = page({ title, description }, {}, "https://acme.example/leak-repair");
    const second = page({ title, description }, {}, "https://acme.example/services");
    const fix = buildFixDrafts({ auditRunId: "a1", page: first, profile, peerPages: [first, second] }).find((f) => f.fixType === "duplicate_title");
    expect(fix?.status).toBe("needs_input");
    expect(fix?.proposedValue).toBeNull();
    expect(fix?.currentValue).toBe(title);
    expect(String(fix?.evidence.note)).toContain("https://acme.example/services");
    expect(buildFixDrafts({ auditRunId: "a1", page: first, profile, peerPages: [first] }).some((f) => f.fixType === "duplicate_title")).toBe(false);
    expect(findingResolved("duplicate_title", "duplicate_title", first, [first, second])).toBe(false);
    expect(findingResolved("duplicate_title", "duplicate_title", first, [first])).toBe(true);
  });

  test("more than one title tag asks for the one title to keep", () => {
    const title = "Leak repair in Nairobi | Acme Plumbing";
    const description = "Leak repair for homes and offices in Nairobi, with a visit booked around the job.";
    const fix = buildFixDrafts({
      auditRunId: "a1",
      page: page({ title, description }, { duplicate_title_tag: true }),
      profile,
    }).find((f) => f.fixType === "duplicate_title");
    expect(fix?.finding).toBe("duplicate_title_tag");
    expect(fix?.proposedValue).toBeNull();
    expect(String(fix?.evidence.note)).toContain("more than one title tag");
  });

  test("stored checks that have no replacement text ask for one", () => {
    const title = "Leak repair in Nairobi | Acme Plumbing";
    const description = "Leak repair for homes and offices in Nairobi, with a visit booked around the job.";
    const other = "Drain clearing for homes and offices in Nairobi, with a visit booked around the job.";
    const first = page({ title, description }, {}, "https://acme.example/leak-repair");
    const second = page({ title: "Drain clearing in Nairobi | Acme Plumbing", description }, {}, "https://acme.example/drains");
    const repeated = buildFixDrafts({ auditRunId: "a1", page: first, profile, peerPages: [first, second] }).find((f) => f.fixType === "duplicate_description");
    expect(repeated?.proposedValue).toBeNull();
    expect(repeated?.currentValue).toBe(description);
    expect(String(repeated?.evidence.note)).toContain("https://acme.example/drains");
    expect(buildFixDrafts({ auditRunId: "a1", page: first, profile, peerPages: [first] }).some((f) => f.fixType === "duplicate_description")).toBe(false);
    expect(findingResolved("duplicate_description", "duplicate_description", first, [first, second])).toBe(false);
    expect(findingResolved("duplicate_description", "duplicate_description", first, [first])).toBe(true);

    const flagged = pageFacts({
      url: "https://acme.example/leak-repair",
      statusCode: 200,
      score: 40,
      metrics: { duplicate_content: true, broken_links: true, meta: { title, description }, checks: { has_links_to_redirects: true, https_to_http_links: true, has_meta_refresh_redirect: true, seo_friendly_url: false, seo_friendly_url_dynamic_check: false, duplicate_meta_tags: true, lorem_ipsum: true, irrelevant_title: true, irrelevant_description: true } },
    });
    const fixes = buildFixDrafts({ auditRunId: "a1", page: flagged, profile });
    const byType = new Map(fixes.map((f) => [f.fixType, f]));
    for (const kind of ["duplicate_content", "broken_link", "redirect_link", "http_link", "meta_refresh", "page_url", "duplicate_meta", "placeholder"] as const) {
      expect(byType.get(kind)?.status).toBe("needs_input");
      expect(byType.get(kind)?.proposedValue).toBeNull();
    }
    expect(byType.get("page_url")?.finding).toBe("url_dynamic");
    expect(byType.get("page_title")?.finding).toBe("irrelevant_title");
    expect(byType.get("meta_description")?.finding).toBe("irrelevant_description");
    expect(byType.get("page_title")?.proposedValue).toBeNull();
    const quiet = page({ title: other, description: other });
    expect(findingResolved("duplicate_content", "duplicate_content", quiet)).toBe(true);
    expect(findingResolved("broken_link", "broken_links", quiet)).toBe(true);
    expect(findingResolved("page_url", "url_dynamic", quiet)).toBe(true);
    expect(findingResolved("placeholder", "lorem_ipsum", quiet)).toBe(true);
    expect(buildFixDrafts({ auditRunId: "a1", page: page({ title, description }, { high_loading_time: true }), profile }).some((f) => f.fixType === "page_url" || f.fixType === "placeholder")).toBe(false);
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
