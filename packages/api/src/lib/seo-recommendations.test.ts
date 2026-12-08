import { describe, expect, test } from "bun:test";
import { EMPTY_BUSINESS_PROFILE, type BusinessProfileData } from "./business-profile-rules";
import { buildSeoRecommendations } from "./seo-recommendations";

const profile: BusinessProfileData = {
  ...EMPTY_BUSINESS_PROFILE,
  businessName: "Acme Plumbing",
  summary: "Emergency plumbing.",
  services: [{ name: "Leak repair" }],
  serviceAreas: ["Nairobi"],
  voice: "Plain and direct.",
  bannedClaims: ["24/7 service", "Cheapest in Kenya"],
  version: 2,
};

describe("SEO recommendations", () => {
  test("uses stored audit counts and does not invent a keyword tally", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile: null,
      auditIssues: [
        { title: "Missing title", severity: "error", category: "technical", url: "https://acme.example/a" },
        { title: "Missing title", severity: "warning", category: "technical", url: "https://acme.example/b" },
      ],
      contentGaps: [],
    });
    expect(recs).toHaveLength(1);
    expect(recs[0]!.title).toBe("Missing title");
    expect(recs[0]!.description).toContain("Stored audit: 2 pages.");
    expect(recs[0]!.description).toContain("https://acme.example/a");
    expect(recs[0]!.description).not.toMatch(/\b15\b/);
    expect(recs[0]!.metadata).toEqual({ source: "audit_issue", pages: 2 });
  });

  test("content gaps quote the stored volume and the business profile claims", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile,
      auditIssues: [],
      contentGaps: [{ keyword: "burst pipe nairobi", searchVolume: 240, opportunity: "high" }],
    });
    const gap = recs.find((r) => r.metadata.source === "content_gap");
    expect(gap?.description).toContain("Stored search volume: 240.");
    expect(gap?.description).toContain("Leak repair");
    expect(gap?.description).toContain("Do not claim or imply: 24/7 service; Cheapest in Kenya.");
    expect(gap?.metadata.businessProfileVersion).toBe(2);
    expect(recs.some((r) => r.title.startsWith("Keep these claims"))).toBe(true);
    expect(recs.some((r) => r.title === "Complete the business profile")).toBe(false);
  });

  test("an empty project says what is missing instead of a placeholder", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile: { ...EMPTY_BUSINESS_PROFILE },
      auditIssues: [],
      contentGaps: [],
    });
    expect(recs).toHaveLength(1);
    expect(recs[0]!.title).toBe("No audit or content-gap data stored yet");
    expect(recs[0]!.description).toContain("Nothing was invented");
  });

  test("a saved profile with gaps lists the missing essentials", () => {
    const recs = buildSeoRecommendations({
      domain: "acme.example",
      profile: { ...profile, summary: null, services: [], serviceAreas: [] },
      auditIssues: [],
      contentGaps: [],
    });
    const task = recs.find((r) => r.title === "Complete the business profile");
    expect(task?.description).toContain("what the business does, services, service areas");
  });
});
