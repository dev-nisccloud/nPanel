export type MarketingSeoAction = "list_projects" | "get_overview" | "get_rankings" | "get_reports";
export type MarketingSeoArgs = {
    action: MarketingSeoAction;
    projectId?: string | null;
    domain?: string | null;
    reportId?: string | null;
    limit?: number | null;
    userId: string;
    userRole: string | null | undefined;
    teamId: string | null;
};
export declare function agentMarketingSeo(params: MarketingSeoArgs): Promise<unknown>;
