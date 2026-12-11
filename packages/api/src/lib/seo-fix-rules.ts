/**
 * Structured SEO fix proposals from stored audit pages. Proposed values are only derived from text
 * already on the page or in the business profile (shortening a long title, adding the saved
 * business name). When that is not enough the fix is `needs_input`: nothing is invented.
 */
import type { BusinessProfileData } from "./business-profile-rules";

export const SEO_FIX_TYPES = [
  "page_title",
  "meta_description",
  "image_alt",
  "page_h1",
  "redirect",
  "internal_link",
  "https",
  "canonical",
  "duplicate_title",
  "duplicate_description",
  "duplicate_content",
  "broken_link",
  "redirect_link",
  "http_link",
  "meta_refresh",
  "page_url",
  "broken_page",
  "duplicate_meta",
  "placeholder",
] as const;
export type SeoFixType = (typeof SEO_FIX_TYPES)[number];

export const TITLE_MAX = 60;
export const TITLE_MIN = 30;
export const DESCRIPTION_MAX = 155;
export const DESCRIPTION_MIN = 70;
/** A missing H1 may reuse the page title, shortened to this length. No words are added. */
export const H1_MAX = 70;
/** Longest address accepted for a redirect target or the page that should add an internal link. */
export const URL_MAX = 2048;

/** The fields the fix builder reads from a DataForSEO On-Page page item. */
export type AuditPageFacts = {
  url: string;
  statusCode: number | null;
  score: number | null;
  title: string | null;
  description: string | null;
  h1: string | null;
  imagesWithoutAlt: boolean;
  /** Location header stored on the page item, when the audit recorded one. */
  redirectLocation: string | null;
  /** Canonical address stored on the page item, when the audit recorded one. */
  canonical: string | null;
  /** Vendor flag: this page's title is also used on another page. */
  duplicateTitle: boolean;
  /** Vendor flag: this page's description is also used on another page. */
  duplicateDescription: boolean;
  /** Vendor flag: this page repeats another page's content. The other page is not stored. */
  duplicateContent: boolean;
  /** Vendor flag: this page has a broken link. The link address is not stored. */
  brokenLinks: boolean;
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
    redirectLocation: str(m.location),
    canonical: str(meta.canonical),
    duplicateTitle: m.duplicate_title === true,
    duplicateDescription: m.duplicate_description === true,
    duplicateContent: m.duplicate_content === true,
    brokenLinks: m.broken_links === true,
    checks,
  };
}

/** An http(s) address with no username or password. Relative addresses resolve against `base`. */
export function absoluteHttpUrl(value: string, base?: string): string | null {
  const raw = value.trim();
  if (!raw || raw.length > URL_MAX) return null;
  try {
    const url = base ? new URL(raw, base) : new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Same hostname, treating www and the bare host as one site. */
export function sameSite(a: string, b: string): boolean {
  try {
    const left = new URL(a).hostname.toLowerCase().replace(/^www\./, "");
    const right = new URL(b).hostname.toLowerCase().replace(/^www\./, "");
    return left.length > 0 && left === right;
  } catch {
    return false;
  }
}

function isRedirectPage(page: AuditPageFacts): boolean {
  const status = page.statusCode;
  return page.checks.is_redirect === true || (status != null && status >= 300 && status < 400);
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
  if (page.checks.irrelevant_title === true) {
    return { finding: "irrelevant_title", proposed: null, note: "The audit says this title does not match the page. Enter a title that describes this page." };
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
  if (page.checks.irrelevant_description === true) {
    return {
      finding: "irrelevant_description",
      proposed: null,
      note: "The audit says this description does not match the page. Enter a description that describes this page.",
    };
  }
  return null;
}

/** A missing H1 reuses the title already on the page. No title means the wording has to be supplied. */
function h1Proposal(page: AuditPageFacts): { finding: string; proposed: string | null; note: string } | null {
  if (page.checks.no_h1_tag !== true) return null;
  const title = page.title;
  if (!title) return { finding: "no_h1_tag", proposed: null, note: "The page has no title to reuse as a heading." };
  const proposed = title.length <= H1_MAX ? title : shortenAtWord(title, H1_MAX, 15);
  return {
    finding: "no_h1_tag",
    proposed,
    note: proposed
      ? proposed === title
        ? "Reuses the page title. No words were added."
        : "The page title shortened at a word boundary. No words were added."
      : "The page title is too long to shorten into a heading.",
  };
}

/** A redirect proposal uses only the address the server already sent. Anything else waits for a person. */
function redirectDraft(page: AuditPageFacts, baseEvidence: Record<string, unknown>): SeoFixDraft {
  const chain = page.checks.redirect_chain === true;
  const observed = page.redirectLocation ? absoluteHttpUrl(page.redirectLocation, page.url) : null;
  const proposed = !chain && observed && sameSite(page.url, observed) ? observed : null;
  const finding = chain ? "redirect_chain" : "is_redirect";
  let note: string;
  if (chain) {
    note = observed
      ? `This address passes through more than one redirect. The audit stored the next address (${observed}) but not the final one.`
      : "This address passes through more than one redirect. The audit did not store the next address.";
  } else if (proposed) {
    note = "The server already sends this address to that URL. Links should use it directly.";
  } else if (observed) {
    note = `The server sends this address to ${observed}, which is a different site, so the new address has to be confirmed.`;
  } else {
    note = "This address redirects, and the audit did not store where it sends people.";
  }
  return {
    fixType: "redirect",
    targetUrl: page.url,
    targetRef: "",
    finding,
    currentValue: page.url,
    proposedValue: proposed,
    status: proposed ? "proposed" : "needs_input",
    risk: isHomePage(page.url) ? "medium" : "low",
    evidence: { ...baseEvidence, check: finding, location: observed, note },
    verificationRequirement: `Fetch ${page.url} and confirm it no longer redirects, or that it redirects once to the approved address.`,
  };
}

function isIndexablePage(page: AuditPageFacts): boolean {
  return !isRedirectPage(page) && (page.statusCode == null || (page.statusCode >= 200 && page.statusCode < 300));
}

/** Other stored pages that use this exact title. Empty titles are not treated as duplicates. */
function titlePeers(page: AuditPageFacts, peers: AuditPageFacts[]): AuditPageFacts[] {
  if (!page.title) return [];
  return peers.filter((peer) => peer.url !== page.url && peer.title === page.title && isIndexablePage(peer));
}

/** A repeated title is named. A replacement title is not written. */
function duplicateTitleDraft(page: AuditPageFacts, peers: AuditPageFacts[], baseEvidence: Record<string, unknown>): SeoFixDraft | null {
  if (!isIndexablePage(page)) return null;
  const multiTag = page.checks.duplicate_title_tag === true;
  const others = titlePeers(page, peers);
  if (!page.duplicateTitle && !multiTag && others.length === 0) return null;
  const listed = others.slice(0, 3).map((peer) => peer.url);
  const extra = others.length - listed.length;
  const where = listed.length === 0 ? "" : ` Also used on ${listed.join(", ")}${extra > 0 ? ` and ${extra} more` : ""}.`;
  const finding = multiTag && others.length === 0 && !page.duplicateTitle ? "duplicate_title_tag" : "duplicate_title";
  const note = multiTag
    ? `This page has more than one title tag.${page.title ? ` The audit stored "${page.title}".` : ""}${where} Enter the one title to keep.`
    : listed.length
      ? `This title is also used on ${listed.join(", ")}${extra > 0 ? ` and ${extra} more` : ""}. Enter a title that belongs only to this page.`
      : "The audit says this title is also used on another page. Enter a title that belongs only to this page.";
  return {
    fixType: "duplicate_title",
    targetUrl: page.url,
    targetRef: "",
    finding,
    currentValue: page.title,
    proposedValue: null,
    status: "needs_input",
    risk: isHomePage(page.url) ? "medium" : "low",
    evidence: { ...baseEvidence, check: finding, otherUrls: listed, note },
    verificationRequirement: `Confirm the next audit no longer reports ${finding} for ${page.url}.`,
  };
}

/** The same address with HTTPS. Nothing else about the URL is changed. */
function httpsDraft(page: AuditPageFacts, baseEvidence: Record<string, unknown>): SeoFixDraft | null {
  if (page.checks.is_http !== true) return null;
  let proposed: string | null = null;
  try {
    const url = new URL(page.url);
    if (url.protocol === "http:") {
      url.protocol = "https:";
      proposed = url.toString();
    }
  } catch {
    proposed = null;
  }
  return {
    fixType: "https",
    targetUrl: page.url,
    targetRef: "",
    finding: "is_http",
    currentValue: page.url,
    proposedValue: proposed,
    status: proposed ? "proposed" : "needs_input",
    risk: isHomePage(page.url) ? "medium" : "low",
    evidence: {
      ...baseEvidence,
      check: "is_http",
      note: proposed
        ? "The same address with HTTPS. Nothing else was changed."
        : "The audit says this page is served over HTTP, but the stored address could not be switched to HTTPS.",
    },
    verificationRequirement: `Open ${proposed ?? page.url} and confirm the next audit no longer reports is_http.`,
  };
}

function canonicalProblem(page: AuditPageFacts): "canonical_to_broken" | "canonical_to_redirect" | "recursive_canonical" | "canonical_chain" | null {
  if (page.checks.canonical_to_broken === true) return "canonical_to_broken";
  if (page.checks.canonical_to_redirect === true) return "canonical_to_redirect";
  if (page.checks.recursive_canonical === true) return "recursive_canonical";
  if (page.checks.canonical_chain === true) return "canonical_chain";
  return null;
}

/** A bad canonical is reported with the address the audit stored. The replacement is not guessed. */
function canonicalDraft(page: AuditPageFacts, baseEvidence: Record<string, unknown>): SeoFixDraft | null {
  const finding = canonicalProblem(page);
  if (!finding) return null;
  const stored = page.canonical ? absoluteHttpUrl(page.canonical, page.url) : null;
  const note = !stored
    ? "The audit found a canonical problem but did not store the address."
    : finding === "canonical_to_broken"
      ? `The canonical address ${stored} returns an error. Enter the address this page should use.`
      : finding === "canonical_to_redirect"
        ? `The canonical address ${stored} redirects. Enter the final address this page should use.`
        : finding === "recursive_canonical"
          ? `The canonical address ${stored} points back and forth with another page. Enter the one address both pages should use.`
          : `The canonical address ${stored} points at a page whose own canonical points somewhere else. Enter the one address this page should use.`;
  return {
    fixType: "canonical",
    targetUrl: page.url,
    targetRef: "",
    finding,
    currentValue: stored,
    proposedValue: null,
    status: "needs_input",
    risk: "low",
    evidence: { ...baseEvidence, check: finding, canonical: stored, note },
    verificationRequirement: `Confirm the next audit no longer reports ${finding} for ${page.url}.`,
  };
}

function needsInput(
  page: AuditPageFacts,
  baseEvidence: Record<string, unknown>,
  fixType: SeoFixType,
  finding: string,
  note: string,
  current: string | null,
  risk: "low" | "medium",
): SeoFixDraft {
  return {
    fixType,
    targetUrl: page.url,
    targetRef: "",
    finding,
    currentValue: current,
    proposedValue: null,
    status: "needs_input",
    risk,
    evidence: { ...baseEvidence, check: finding, note },
    verificationRequirement: `Confirm the next audit no longer reports ${finding} for ${page.url}.`,
  };
}

function isBrokenPage(page: AuditPageFacts): boolean {
  if (isRedirectPage(page)) return false;
  const status = page.statusCode;
  if (status != null && (status < 200 || status >= 300)) return true;
  return page.checks.is_4xx_code === true || page.checks.is_5xx_code === true || page.checks.is_broken === true;
}

function brokenFinding(page: AuditPageFacts): "is_5xx_code" | "is_4xx_code" | "is_broken" {
  const status = page.statusCode;
  if (page.checks.is_5xx_code === true || (status != null && status >= 500)) return "is_5xx_code";
  if (page.checks.is_4xx_code === true || (status != null && status >= 400)) return "is_4xx_code";
  return "is_broken";
}

/** Other stored pages that use this exact description. Empty descriptions are not duplicates. */
function descriptionPeers(page: AuditPageFacts, peers: AuditPageFacts[]): AuditPageFacts[] {
  if (!page.description) return [];
  return peers.filter((peer) => peer.url !== page.url && peer.description === page.description && isIndexablePage(peer));
}

/** A repeated description is named. A replacement description is not written. */
function duplicateDescriptionDraft(page: AuditPageFacts, peers: AuditPageFacts[], baseEvidence: Record<string, unknown>): SeoFixDraft | null {
  if (!isIndexablePage(page)) return null;
  const others = descriptionPeers(page, peers);
  if (!page.duplicateDescription && others.length === 0) return null;
  const listed = others.slice(0, 3).map((peer) => peer.url);
  const extra = others.length - listed.length;
  const note = listed.length
    ? `This description is also used on ${listed.join(", ")}${extra > 0 ? ` and ${extra} more` : ""}. Enter a description that belongs only to this page.`
    : "The audit says this description is also used on another page. Enter a description that belongs only to this page.";
  return needsInput(page, baseEvidence, "duplicate_description", "duplicate_description", note, page.description, isHomePage(page.url) ? "medium" : "low");
}

function urlFinding(page: AuditPageFacts): "url_characters" | "url_dynamic" | "url_too_long" | "url_keywords" | "seo_friendly_url" | null {
  if (page.checks.seo_friendly_url !== false) return null;
  if (page.checks.seo_friendly_url_characters_check === false) return "url_characters";
  if (page.checks.seo_friendly_url_dynamic_check === false) return "url_dynamic";
  if (page.checks.seo_friendly_url_relative_length_check === false) return "url_too_long";
  if (page.checks.seo_friendly_url_keywords_check === false) return "url_keywords";
  return "seo_friendly_url";
}

function urlNote(finding: NonNullable<ReturnType<typeof urlFinding>>): string {
  if (finding === "url_characters") return "This address uses characters outside letters, numbers and dashes. Enter the address this page should use.";
  if (finding === "url_dynamic") return "This address uses query parameters. Enter the address this page should use.";
  if (finding === "url_too_long") return "This address is longer than 120 characters. Enter a shorter address on this site.";
  if (finding === "url_keywords") return "This address does not match the page title. Enter the address this page should use.";
  return "The audit says this address is hard for search to read. Enter the address this page should use.";
}

/** Fix drafts for one audited page. Redirects and error pages are handled on their own. */
export function buildFixDrafts(input: {
  auditRunId: string;
  page: AuditPageFacts;
  profile: BusinessProfileData | null;
  searchConsole?: { clicks: number; impressions: number; ctr: number; position: number } | null;
  /** Other pages from the same audit, used only to name a repeated title or description. */
  peerPages?: AuditPageFacts[];
}): SeoFixDraft[] {
  const { page } = input;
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
  if (isRedirectPage(page)) return [redirectDraft(page, baseEvidence)];
  if (isBrokenPage(page)) {
    const finding = brokenFinding(page);
    return [
      needsInput(
        page,
        baseEvidence,
        "broken_page",
        finding,
        "This address returns an error. Fix the page, or enter the address people should use instead.",
        page.url,
        isHomePage(page.url) ? "medium" : "low",
      ),
    ];
  }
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
      risk: (fixType === "page_title" || fixType === "page_h1") && isHomePage(page.url) ? "medium" : "low",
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
  const h = h1Proposal(page);
  if (h) {
    finalize(
      "page_h1",
      h,
      page.h1,
      `Fetch ${page.url} and confirm the main heading is exactly the approved text, then confirm the next audit no longer reports no_h1_tag.`,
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
  const httpsFix = httpsDraft(page, baseEvidence);
  if (httpsFix) drafts.push(httpsFix);
  const canonicalFix = canonicalDraft(page, baseEvidence);
  if (canonicalFix) drafts.push(canonicalFix);
  const duplicate = duplicateTitleDraft(page, input.peerPages ?? [], baseEvidence);
  if (duplicate) drafts.push(duplicate);
  const repeatedDescription = duplicateDescriptionDraft(page, input.peerPages ?? [], baseEvidence);
  if (repeatedDescription) drafts.push(repeatedDescription);
  if (page.duplicateContent) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "duplicate_content",
        "duplicate_content",
        "The audit says this page repeats content from another page and does not name that page. Write a short note of what should be unique here.",
        null,
        isHomePage(page.url) ? "medium" : "low",
      ),
    );
  }
  if (page.brokenLinks) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "broken_link",
        "broken_links",
        "This page has a broken link. The audit does not list which address. Enter the address that link should use.",
        null,
        "low",
      ),
    );
  }
  if (page.checks.has_links_to_redirects === true) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "redirect_link",
        "has_links_to_redirects",
        "This page links to an address that redirects. The audit does not list which link. Enter the final address that link should use.",
        null,
        "low",
      ),
    );
  }
  if (page.checks.https_to_http_links === true) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "http_link",
        "https_to_http_links",
        "This HTTPS page links to an HTTP address. The audit does not list which link. Enter the HTTPS address that link should use.",
        null,
        "low",
      ),
    );
  }
  if (page.checks.has_meta_refresh_redirect === true) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "meta_refresh",
        "has_meta_refresh_redirect",
        "This page uses a meta refresh to send people elsewhere. The audit did not store that address. Enter the address this page should use.",
        page.url,
        isHomePage(page.url) ? "medium" : "low",
      ),
    );
  }
  const address = urlFinding(page);
  if (address) {
    drafts.push(needsInput(page, baseEvidence, "page_url", address, urlNote(address), page.url, isHomePage(page.url) ? "medium" : "low"));
  }
  if (page.checks.duplicate_meta_tags === true) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "duplicate_meta",
        "duplicate_meta_tags",
        "This page repeats a meta tag. The audit does not say which one. Enter the one value to keep.",
        null,
        "low",
      ),
    );
  }
  if (page.checks.lorem_ipsum === true) {
    drafts.push(
      needsInput(
        page,
        baseEvidence,
        "placeholder",
        "lorem_ipsum",
        "This page still has placeholder text. Write the wording that should replace it.",
        null,
        "low",
      ),
    );
  }
  if (page.checks.is_orphan_page === true) {
    drafts.push({
      fixType: "internal_link",
      targetUrl: page.url,
      targetRef: "",
      finding: "is_orphan_page",
      currentValue: null,
      proposedValue: null,
      status: "needs_input",
      risk: "low",
      evidence: {
        ...baseEvidence,
        check: "is_orphan_page",
        note: "The crawl found no links to this page. Enter the address of a page on this site that should link to it.",
      },
      verificationRequirement: `Confirm the next audit no longer reports is_orphan_page for ${page.url}.`,
    });
  }
  return drafts;
}

/** True when a later audit of the same page no longer shows the finding. */
export function findingResolved(fixType: SeoFixType, finding: string, page: AuditPageFacts, peerPages?: AuditPageFacts[]): boolean {
  if (fixType === "image_alt") return !page.imagesWithoutAlt;
  if (fixType === "page_h1") return page.checks.no_h1_tag !== true;
  if (fixType === "redirect") return !isRedirectPage(page);
  if (fixType === "internal_link") return page.checks.is_orphan_page !== true;
  if (fixType === "https") return page.checks.is_http !== true;
  if (fixType === "canonical") return !canonicalProblem(page);
  if (fixType === "duplicate_title") {
    if (finding === "duplicate_title_tag") return page.checks.duplicate_title_tag !== true;
    return page.duplicateTitle !== true && page.checks.duplicate_title_tag !== true && titlePeers(page, peerPages ?? []).length === 0;
  }
  if (fixType === "duplicate_description") {
    return page.duplicateDescription !== true && descriptionPeers(page, peerPages ?? []).length === 0;
  }
  if (fixType === "duplicate_content") return page.duplicateContent !== true;
  if (fixType === "broken_link") return page.brokenLinks !== true;
  if (fixType === "redirect_link") return page.checks.has_links_to_redirects !== true;
  if (fixType === "http_link") return page.checks.https_to_http_links !== true;
  if (fixType === "meta_refresh") return page.checks.has_meta_refresh_redirect !== true;
  if (fixType === "page_url") return page.checks.seo_friendly_url !== false;
  if (fixType === "broken_page") return !isBrokenPage(page);
  if (fixType === "duplicate_meta") return page.checks.duplicate_meta_tags !== true;
  if (fixType === "placeholder") return page.checks.lorem_ipsum !== true;
  if (fixType === "page_title") return titleProposal(page, null)?.finding !== finding;
  return descriptionProposal(page)?.finding !== finding;
}

/** How an edited proposal is checked. Address fixes must be http(s); some must stay on the same site. */
export function proposalEdit(fixType: string): { max: number; address: boolean; sameSite: boolean; https: boolean } {
  if (fixType === "page_title" || fixType === "duplicate_title") return { max: TITLE_MAX, address: false, sameSite: false, https: false };
  if (
    fixType === "meta_description" ||
    fixType === "duplicate_description" ||
    fixType === "duplicate_content" ||
    fixType === "duplicate_meta" ||
    fixType === "placeholder"
  ) {
    return { max: DESCRIPTION_MAX, address: false, sameSite: false, https: false };
  }
  if (fixType === "page_h1") return { max: H1_MAX, address: false, sameSite: false, https: false };
  if (fixType === "redirect" || fixType === "broken_link" || fixType === "redirect_link" || fixType === "meta_refresh" || fixType === "broken_page") {
    return { max: URL_MAX, address: true, sameSite: false, https: false };
  }
  if (fixType === "internal_link" || fixType === "canonical" || fixType === "page_url") return { max: URL_MAX, address: true, sameSite: true, https: false };
  if (fixType === "https") return { max: URL_MAX, address: true, sameSite: true, https: true };
  if (fixType === "http_link") return { max: URL_MAX, address: true, sameSite: false, https: true };
  return { max: 125, address: false, sameSite: false, https: false };
}

/** Short name used when a recommendation lists the fixes on one page. */
export function fixKindLabel(fixType: string): string {
  const labels: Record<string, string> = {
    page_title: "title",
    page_h1: "heading",
    redirect: "redirect",
    internal_link: "internal link",
    https: "HTTPS",
    canonical: "canonical",
    duplicate_title: "duplicate title",
    duplicate_description: "duplicate description",
    duplicate_content: "duplicate content",
    broken_link: "broken link",
    redirect_link: "link to a redirect",
    http_link: "HTTP link",
    meta_refresh: "meta refresh",
    page_url: "page address",
    broken_page: "broken page",
    duplicate_meta: "duplicate meta tag",
    placeholder: "placeholder text",
  };
  return labels[fixType] ?? "meta description";
}
