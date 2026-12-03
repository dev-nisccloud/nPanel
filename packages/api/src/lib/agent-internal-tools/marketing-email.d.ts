export type MarketingEmailAction = "list_campaigns" | "get_campaign" | "get_totals";
export type MarketingEmailArgs = {
    action: MarketingEmailAction;
    campaignId?: string | null;
    search?: string | null;
    status?: string | null;
    includeHtml?: boolean | null;
    limit?: number | null;
    userId: string;
    userRole: string | null | undefined;
    teamId: string | null;
};
export declare function agentMarketingEmail(params: MarketingEmailArgs): Promise<unknown>;
