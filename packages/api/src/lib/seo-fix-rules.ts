/**
 * Structured SEO fix proposals from stored audit pages. Proposed values are only derived from text
 * already on the page or in the business profile (shortening a long title, adding the saved
 * business name). When that is not enough the fix is `needs_input`: nothing is invented.
 */
import type { BusinessProfileData } from "./business-profile-rules";

export const SEO_FIX_TYPES = ["page_title", "meta_description", "image_alt"] as const;
export type SeoFixType = (typeof SEO_FIX_TYPES)[number];

export const TITLE_MAX = 60;
export const TITLE_MIN = 30;
export const DESCRIPTION_MAX = 155;
export const DESCRIPTION_MIN = 70;

/** The fields the fix builder reads from a DataForSEO On-Page page item. */
export type AuditPageFacts = {
  url: string;
  statusCode: number | null;
  score: number | null;
  title: string | null;
  description: string | null;
  h1: string | null;
  imagesWithoutAlt: boolean;
  checks: Record<string, boolean>;
};

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.replace(/\s+/g, " ").trim() : null;
}

/** Reads a stored page row; unknown shapes give nulls rather than guesses. */
export function pageFacts(row: { url: string; statusCode: number | null; score: number | null; metrics: unknown }): AuditPageFacts {
  const m = (row.metrics && typeof row.metrics === "object" ? row.metrics : {}) as Record<string, unknown>;
  const meta = (m.meta && typeof m.meta === "object" ? m.meta : {}) as Record<string, unknown>;
  const htags = (meta.htags && typeof meta.htags === "object" ? meta.htags : {}) as Record<string, unknown>;
  const rawChecks = (m.checks && typeof m.checks === "object" ? m.checks : {}) as Record<string, unknown>;
  const checks: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(rawChecks)) if (typeof v === "boolean") checks[k] = v;
  const h1List = Array.isArray(htags.h1) ? htags.h1 : [];
  return {
    url: row.url,
    statusCode: row.statusCode,
    score: row.score,
    title: str(meta.title),
    description: str(meta.description),
    h1: str(h1List[0]),
    imagesWithoutAlt: checks.no_image_alt === true,
    checks,
  };
}

/** Words a shortened title or description must not end on ("…leak repair and"). */
const DANGLING_WORDS = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "with", "&"]);
const CONJUNCTIONS = new Set(["and", "or", "&"]);

function dropDanglingTail(text: string, cutMidPhrase: boolean): string {
  const words = text.split(" ");
  // "and blocked" from "and blocked drain specialists": the second half of a pair cut short.
  if (cutMidPhrase && words.length > 3 && CONJUNCTIONS.has(words[words.length - 2]!.toLowerCase())) words.splice(-2);
  while (words.length > 1 && DANGLING_WORDS.has(words[words.length - 1]!.toLowerCase())) words.pop();
  return words.join(" ").replace(/[\s,;:|\-–—]+$/, "");
}

/** Cuts at a word boundary without adding characters. Returns null if too little is left. */
export function shortenAtWord(text: string, max: number, minKeep: number): string | null {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  const raw = lastSpace > 0 ? cut.slice(0, lastSpace) : text.slice(0, max);
  let out = dropDanglingTail(raw.replace(/[\s,;:|\-–—]+$/, ""), !/[,;:|\-–—]$/.test(raw));
  const sentence = out.lastIndexOf(". ");
  if (max >= DESCRIPTION_MIN && sentence >= minKeep) out = out.slice(0, sentence + 1);
  return out.length >= minKeep ? out : null;
}

export function containsBannedClaim(text: string, banned: readonly string[]): string | null {
  const lower = text.toLowerCase();
  return banned.find((b) => b.trim() && lower.includes(b.trim().toLowerCase())) ?? null;
}

function isHomePage(url: string): boolean {
  try {
    const p = new URL(url).pathname;
    return p === "/" || p === "";
  } catch {
    return false;
  }
}

export type SeoFixDraft = {
  fixType: SeoFixType;
  targetUrl: string;
  targetRef: string;
  finding: string;
  currentValue: string | null;
  proposedValue: string | null;
  status: "proposed" | "needs_input";
  risk: "low" | "medium" | "high";
  evidence: Record<string, unknown>;
  verificationRequirement: string;
};

function withBrand(base: string, brand: string | null): string | null {
  if (!brand || base.toLowerCase().includes(brand.toLowerCase())) return base.length <= TITLE_MAX ? base : null;
  const joined = `${base} | ${brand}`;
  return joined.length <= TITLE_MAX ? joined : base.length <= TITLE_MAX ? base : null;
}

function titleProposal(page: AuditPageFacts, brand: string | null): { finding: string; proposed: string | null; note: string } | null {
  const title = page.title;
  const long = page.checks.title_too_long === true || (title != null && title.length > TITLE_MAX);
  const short = page.checks.title_too_short === true || (title != null && title.length < TITLE_MIN);
  const missing = page.checks.no_title === true || title == null;
  if (missing) {
    const fromH1 = page.h1 ? withBrand(page.h1, brand) : null;
    return {
      finding: "no_title",
      proposed: fromH1,
      note: fromH1 ? "Built from the page's main heading and the saved business name." : "The page has no main heading to build a title from.",
    };
  }
  if (long && title) {
    return {
      finding: "title_too_long",
      proposed: shortenAtWord(title, TITLE_MAX, 15),
      note: "The existing title shortened at a word boundary; no words were added.",
    };
  }
  if (short && title) {
    const base = page.h1 && page.h1.length > title.length && page.h1.length <= TITLE_MAX ? page.h1 : title;
    const proposed = withBrand(base, brand);
    const changed = proposed && proposed !== title && proposed.length > title.length ? proposed : null;
    return {
      finding: "title_too_short",
      proposed: changed,
      note: changed ? "Uses the page heading and the saved business name." : "No page heading or business name to lengthen it with.",
    };
  }
  return null;
}

function descriptionProposal(page: AuditPageFacts): { finding: string; proposed: string | null; note: string } | null {
  const d = page.description;
  if (page.checks.no_description === true || d == null) {
    return { finding: "no_description", proposed: null, note: "There is no page text in the audit to write a description from." };
  }
  if (d.length > DESCRIPTION_MAX) {
    return {
      finding: "description_too_long",
      proposed: shortenAtWord(d, DESCRIPTION_MAX, DESCRIPTION_MIN),
      note: "The existing description shortened at a sentence or word boundary.",
    };
  }
  if (d.length < DESCRIPTION_MIN) {
    return { finding: "description_too_short", proposed: null, note: "Needs more text about the page than the audit captured." };
  }
  return null;
}

/** Fix drafts for one audited page. Pages that did not load (non-2xx) get none. */
export function buildFixDrafts(input: {
  auditRunId: string;
  page: AuditPageFacts;
  profile: BusinessProfileData | null;
  searchConsole?: { clicks: number; impressions: number; ctr: number; position: number } | null;
}): SeoFixDraft[] {
  const { page } = input;
  if (page.statusCode != null && (page.statusCode < 200 || page.statusCode >= 300)) return [];
  const profile = input.profile && input.profile.version > 0 ? input.profile : null;
  const brand = profile?.businessName?.trim() || null;
  const banned = profile?.bannedClaims ?? [];
  const baseEvidence = {
    auditRunId: input.auditRunId,
    pageStatusCode: page.statusCode,
    pageScore: page.score,
    searchConsole: input.searchConsole ?? null,
    businessProfileVersion: profile?.version ?? null,
  };
  const drafts: SeoFixDraft[] = [];

  const finalize = (
    fixType: SeoFixType,
    p: { finding: string; proposed: string | null; note: string },
    current: string | null,
    verification: string,
  ) => {
    let proposed = p.proposed;
    let note = p.note;
    const bannedHit = proposed ? containsBannedClaim(proposed, banned) : null;
    if (bannedHit) {
      proposed = null;
      note = `The candidate text contains "${bannedHit}", which the business profile says never to claim.`;
    }
    drafts.push({
      fixType,
      targetUrl: page.url,
      targetRef: "",
      finding: p.finding,
      currentValue: current,
      proposedValue: proposed,
      status: proposed ? "proposed" : "needs_input",
      risk: fixType === "page_title" && isHomePage(page.url) ? "medium" : "low",
      evidence: { ...baseEvidence, check: p.finding, currentLength: current?.length ?? 0, note },
      verificationRequirement: verification,
    });
  };

  const t = titleProposal(page, brand);
  if (t) {
    finalize(
      "page_title",
      t,
      page.title,
      `Fetch ${page.url} and confirm the <title> is exactly the approved text, then confirm the next audit no longer reports ${t.finding}.`,
    );
  }
  const d = descriptionProposal(page);
  if (d) {
    finalize(
      "meta_description",
      d,
      page.description,
      `Fetch ${page.url} and confirm the meta description is exactly the approved text, then confirm the next audit no longer reports ${d.finding}.`,
    );
  }
  if (page.imagesWithoutAlt) {
    drafts.push({
      fixType: "image_alt",
      targetUrl: page.url,
      targetRef: "",
      finding: "no_image_alt",
      currentValue: null,
      proposedValue: null,
      status: "needs_input",
      risk: "low",
      evidence: { ...baseEvidence, check: "no_image_alt", note: "The audit reports images without alt text on this page but does not list which images." },
      verificationRequirement: `Confirm every image on ${page.url} has alt text, then confirm the next audit no longer reports no_image_alt.`,
    });
  }
  return drafts;
}

/** True when a later audit of the same page no longer shows the finding. */
export function findingResolved(fixType: SeoFixType, finding: string, page: AuditPageFacts): boolean {
  if (fixType === "image_alt") return !page.imagesWithoutAlt;
  if (fixType === "page_title") return titleProposal(page, null)?.finding !== finding;
  return descriptionProposal(page)?.finding !== finding;
}
