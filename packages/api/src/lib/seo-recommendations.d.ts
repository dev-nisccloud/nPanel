import { type BusinessProfileData } from "./business-profile-rules";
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
export declare function buildSeoRecommendations(input: {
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
}): SeoRecommendationDraft[];
