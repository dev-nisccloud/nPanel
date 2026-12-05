/**
 * Structured SEO fix proposals from stored audit pages. Proposed values are only derived from text
 * already on the page or in the business profile (shortening a long title, adding the saved
 * business name). When that is not enough the fix is `needs_input`: nothing is invented.
 */
import type { BusinessProfileData } from "./business-profile-rules";
export declare const SEO_FIX_TYPES: readonly ["page_title", "meta_description", "image_alt", "page_h1", "redirect", "internal_link", "https", "canonical", "duplicate_title", "duplicate_description", "duplicate_content", "broken_link", "redirect_link", "http_link", "meta_refresh", "page_url", "broken_page", "duplicate_meta", "placeholder"];
export type SeoFixType = (typeof SEO_FIX_TYPES)[number];
export declare const TITLE_MAX = 60;
export declare const TITLE_MIN = 30;
export declare const DESCRIPTION_MAX = 155;
export declare const DESCRIPTION_MIN = 70;
/** A missing H1 may reuse the page title, shortened to this length. No words are added. */
export declare const H1_MAX = 70;
/** Longest address accepted for a redirect target or the page that should add an internal link. */
export declare const URL_MAX = 2048;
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
/** An http(s) address with no username or password. Relative addresses resolve against `base`. */
export declare function absoluteHttpUrl(value: string, base?: string): string | null;
/** Same hostname, treating www and the bare host as one site. */
export declare function sameSite(a: string, b: string): boolean;
/** Reads a stored page row; unknown shapes give nulls rather than guesses. */
export declare function pageFacts(row: {
    url: string;
    statusCode: number | null;
    score: number | null;
    metrics: unknown;
}): AuditPageFacts;
/** Cuts at a word boundary without adding characters. Returns null if too little is left. */
export declare function shortenAtWord(text: string, max: number, minKeep: number): string | null;
export declare function containsBannedClaim(text: string, banned: readonly string[]): string | null;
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
/** Fix drafts for one audited page. Redirects and error pages are handled on their own. */
export declare function buildFixDrafts(input: {
    auditRunId: string;
    page: AuditPageFacts;
    profile: BusinessProfileData | null;
    searchConsole?: {
        clicks: number;
        impressions: number;
        ctr: number;
        position: number;
    } | null;
    /** Other pages from the same audit, used only to name a repeated title or description. */
    peerPages?: AuditPageFacts[];
}): SeoFixDraft[];
/** True when a later audit of the same page no longer shows the finding. */
export declare function findingResolved(fixType: SeoFixType, finding: string, page: AuditPageFacts, peerPages?: AuditPageFacts[]): boolean;
/** How an edited proposal is checked. Address fixes must be http(s); some must stay on the same site. */
export declare function proposalEdit(fixType: string): {
    max: number;
    address: boolean;
    sameSite: boolean;
    https: boolean;
};
/** Short name used when a recommendation lists the fixes on one page. */
export declare function fixKindLabel(fixType: string): string;
