/** Replaces open recommendations for one project. Dismissed ones are kept. */
export declare function refreshSeoRecommendations(input: {
    projectId: string;
    teamId: string | null;
    domain: string;
}): Promise<{
    type: "quick_win" | "opportunity" | "anomaly" | "task";
    category: "keyword" | "content" | "technical" | "link" | "local";
    title: string;
    description: string;
    impact: "high" | "medium" | "low";
    effort: "high" | "medium" | "low";
    priority: number;
    metadata: Record<string, unknown>;
    id: `${string}-${string}-${string}-${string}-${string}`;
    projectId: string;
}[]>;
