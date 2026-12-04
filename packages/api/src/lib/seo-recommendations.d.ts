import { type BusinessProfileData } from "./business-profile-rules";
import { type AuditPageFacts } from "./seo-fix-rules";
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
export type SearchConsolePage = {
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
};
export type RecommendationInput = {
    domain: string;
    profile: BusinessProfileData | null;
    auditIssues: Array<{
        title: string;
        severity: string;
        category: string;
        url: string | null;
    }>;
    contentGaps: Array<{
        keyword: string;
        searchVolume: number | null;
        opportunity: string | null;
    }>;
    audit?: {
        id: string;
        completedAt: Date | null;
        pages: AuditPageFacts[];
        previousIssueTitles: string[] | null;
    } | null;
    rank?: {
        tracked: number;
        keywords: Array<{
            keyword: string;
            latest: number | null;
            previous: number | null;
            checkedAt: Date | null;
        }>;
    } | null;
    searchConsole?: {
        state: SourceState;
        pages: SearchConsolePage[];
        error?: string;
    } | null;
    aiVisibility?: {
        state: SourceState;
        mentions: number | null;
        capturedAt: Date | null;
    } | null;
};
/** Ties a page or keyword to the saved services and areas, or says that it could not. */
export declare function businessRelevance(target: string, profile: BusinessProfileData | null): string;
export declare function buildSeoRecommendations(input: RecommendationInput): SeoRecommendationDraft[];
