import type { BusinessProfileData } from "./business-profile-rules";
import { type AuditPageFacts } from "./seo-fix-rules";
import { type RecommendationInput } from "./seo-recommendations";
export declare function loadProfileForTeam(teamId: string | null): Promise<BusinessProfileData | null>;
/** Search Console pages for the last 28 days, or why there are none. */
export declare function loadSearchConsolePages(gscSiteId: string | null): Promise<NonNullable<RecommendationInput["searchConsole"]>>;
export declare function loadAuditPages(auditRunId: string): Promise<AuditPageFacts[]>;
/** Replaces open recommendations for one project. Dismissed ones are kept. */
export declare function refreshSeoRecommendations(input: {
    projectId: string;
    teamId: string | null;
    domain: string;
    gscSiteId?: string | null;
    searchConsole?: RecommendationInput["searchConsole"];
}): Promise<{
    id: `${string}-${string}-${string}-${string}-${string}`;
    projectId: string;
    type: "opportunity" | "task" | "quick_win" | "anomaly";
    category: "link" | "content" | "keyword" | "technical" | "local";
    title: string;
    description: string;
    impact: "low" | "medium" | "high";
    effort: "low" | "medium" | "high";
    priority: number;
    metadata: Record<string, unknown>;
    pageUrl: string | null;
    evidence: Record<string, unknown> | null;
    businessRelevance: string | null;
    proposedImprovement: string | null;
    automationEligibility: "manual" | "fix_object" | "not_applicable";
    status: string;
    sourceAuditRunId: string | null;
}[]>;
