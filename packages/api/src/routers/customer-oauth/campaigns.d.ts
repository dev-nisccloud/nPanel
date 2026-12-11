/**
 * Campaigns for a customer-connected Meta ad account.
 * Reads live from the Marketing API with the customer OAuth token.
 */
export declare const customerOAuthCampaignsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../..").Context;
    meta: object;
    errorShape: {
        message: string;
        data: {
            stack: string | undefined;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    getDetails: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            campaignId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            publisherPlatform?: "instagram" | undefined;
            teamId?: string | undefined;
        };
        output: {
            success: true;
            timeRange: {
                since: string;
                until: string;
            };
            campaign: {
                success: true;
                data: any;
            };
            account: {
                success: true;
                data: {
                    id: any;
                    account_id: any;
                    name: any;
                    currency: any;
                    timezone_name: any;
                    business_name: any;
                    account_status: any;
                };
            };
            adSets: {
                success: boolean;
                error: string | undefined;
                data: {
                    id: any;
                    name: any;
                    ad_set_name: any;
                    status: string;
                    daily_budget: string | null;
                    lifetime_budget: string | null;
                    budget_remaining: string | null;
                    bid_amount: any;
                    targeting: any;
                    publisher_platforms: any;
                    instagram_positions: any;
                    start_time: any;
                    stop_time: any;
                    created_time: any;
                    updated_time: any;
                    insights: {
                        reach: string | null;
                        impressions: string | null;
                        clicks: string | null;
                        link_clicks: string | null;
                        cpc: string | null;
                        ctr: string | null;
                        spend: string | null;
                        cpm: string | null;
                        cpp: string | null;
                        frequency: string | null;
                        unique_clicks: string | null;
                        unique_ctr: string | null;
                        purchase_roas: any;
                        quality_ranking: any;
                        engagement_rate_ranking: any;
                        conversion_rate_ranking: any;
                        cost_per_result: string | null;
                        leads: string | null;
                        cost_per_lead: string | null;
                        actions: any;
                    } | null;
                }[];
            };
            ads: {
                success: boolean;
                error: string | undefined;
                data: {
                    id: any;
                    adset_id: any;
                    name: any;
                    ad_name: any;
                    status: string;
                    creative: any;
                    created_time: any;
                    updated_time: any;
                    insights: {
                        reach: string | null;
                        impressions: string | null;
                        clicks: string | null;
                        link_clicks: string | null;
                        cpc: string | null;
                        ctr: string | null;
                        spend: string | null;
                        cpm: string | null;
                        cpp: string | null;
                        frequency: string | null;
                        unique_clicks: string | null;
                        unique_ctr: string | null;
                        purchase_roas: any;
                        quality_ranking: any;
                        engagement_rate_ranking: any;
                        conversion_rate_ranking: any;
                        cost_per_result: string | null;
                        leads: string | null;
                        cost_per_lead: string | null;
                        actions: any;
                    } | null;
                }[];
            };
            targeting: {
                data: Record<string, {
                    content?: string;
                    children?: string[];
                }[]>;
            };
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    getCharts: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            campaignId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            publisherPlatform?: "instagram" | undefined;
            teamId?: string | undefined;
        };
        output: {
            success: true;
            timeRange: {
                since: string;
                until: string;
            };
            dailyPerformance: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            gender: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            platform: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            device: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            region: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            placement: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            age: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
            hourly: {
                data: any[];
                success: boolean;
                error: string;
            } | {
                data: any[];
                success: boolean;
                error?: undefined;
            };
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            publisherPlatform?: "instagram" | undefined;
            teamId?: string | undefined;
        };
        output: {
            campaigns: {
                id: string;
                name: string;
                objective: any;
                status: any;
                startTime: any;
                stopTime: any;
                budget: number | null;
                insights: {
                    reach: number;
                    impressions: number;
                    clicks: number;
                    ctr: string;
                    spend: number;
                    results: number | null;
                    costPerResult: number | null;
                } | null;
            }[];
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
