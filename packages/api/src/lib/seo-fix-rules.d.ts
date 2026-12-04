/**
 * Structured SEO fix proposals from stored audit pages. Proposed values are only derived from text
 * already on the page or in the business profile (shortening a long title, adding the saved
 * business name). When that is not enough the fix is `needs_input`: nothing is invented.
 */
import type { BusinessProfileData } from "./business-profile-rules";
export declare const SEO_FIX_TYPES: readonly ["page_title", "meta_description", "image_alt"];
export type SeoFixType = (typeof SEO_FIX_TYPES)[number];
export declare const TITLE_MAX = 60;
export declare const TITLE_MIN = 30;
export declare const DESCRIPTION_MAX = 155;
export declare const DESCRIPTION_MIN = 70;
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
/** Fix drafts for one audited page. Pages that did not load (non-2xx) get none. */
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
}): SeoFixDraft[];
/** True when a later audit of the same page no longer shows the finding. */
export declare function findingResolved(fixType: SeoFixType, finding: string, page: AuditPageFacts): boolean;
