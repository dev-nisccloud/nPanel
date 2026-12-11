/**
 * LinkedIn ads for a customer-connected ad account.
 * Reads live from the Marketing API with the customer OAuth token.
 * A LinkedIn campaign group is the campaign shown in this workspace.
 * Campaigns under that group are the ad sets, and creatives are the ads.
 */
import type { MetaUserProfile } from "../../lib/meta-oauth-provider";
export declare const LINKEDIN_ADS_SCOPES: string[];
type InsightTotals = {
    impressions: number;
    clicks: number;
    spend: number;
    conversions: number;
    leads: number;
    landingPageClicks: number;
    engagements: number;
    videoViews: number;
    videoCompletions: number;
};
export declare function linkedInAuthorizeUrl(redirectUri: string, state: string): string;
export declare function exchangeLinkedInCode(code: string, redirectUri: string): Promise<{
    accessToken: string;
    refreshToken: string | null;
    expiresIn: number;
    scopes: string[];
    profile: MetaUserProfile;
}>;
export declare function listLinkedInSelectableAssets(accessToken: string): Promise<{
    platformAssetId: string;
    assetType: string;
    name: string;
    username: null;
    profilePictureUrl: null;
    description: string | null;
    parentAssetId: null;
    accountAccessToken: null;
    accountTokenExpiresAt: null;
    permissions: null;
    capabilities: null;
    businessId: null;
    businessName: null;
    metadata: {
        currency: string | null;
        timezone: string | null;
        account_status: string | null;
        type: string | null;
        reference: string | null;
    };
}[]>;
export declare const customerOAuthLinkedInRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            teamId?: string | undefined;
        };
        output: {
            campaigns: {
                id: string;
                name: string;
                objective: string;
                status: string;
                startTime: string | null;
                stopTime: string | null;
                createdAt: string | null;
                budget: number | null;
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    leads: number;
                    results: number;
                    costPerResult: number | null;
                    landingPageClicks: number;
                    engagements: number;
                    videoViews: number;
                    videoCompletions: number;
                    reach: number;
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
    getDetails: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            campaignId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            teamId?: string | undefined;
        };
        output: {
            success: true;
            currency: string;
            accountName: string;
            timeRange: {
                since: string;
                until: string;
            };
            campaign: {
                id: string;
                name: string;
                status: string;
                objective: string;
                startTime: string | null;
                stopTime: string | null;
                dailyBudget: number | null;
                totalBudget: number | null;
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    leads: number;
                    results: number;
                    costPerResult: number | null;
                    landingPageClicks: number;
                    engagements: number;
                    videoViews: number;
                    videoCompletions: number;
                    reach: number;
                } | null;
            };
            adSets: {
                id: string;
                name: string;
                status: string;
                objective: string;
                costType: string | null;
                dailyBudget: number | null;
                totalBudget: number | null;
                unitCost: number | null;
                startTime: string | null;
                stopTime: string | null;
                targeting: {
                    label: string;
                    values: string;
                }[];
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    leads: number;
                    results: number;
                    costPerResult: number | null;
                    landingPageClicks: number;
                    engagements: number;
                    videoViews: number;
                    videoCompletions: number;
                    reach: number;
                } | null;
                ads: {
                    id: string;
                    name: string;
                    status: string;
                    reviewStatus: string | null;
                    type: string | null;
                    insights: {
                        impressions: number;
                        clicks: number;
                        spend: number;
                        ctr: string;
                        cpc: number | null;
                        conversions: number;
                        leads: number;
                        results: number;
                        costPerResult: number | null;
                        landingPageClicks: number;
                        engagements: number;
                        videoViews: number;
                        videoCompletions: number;
                        reach: number;
                    } | null;
                }[];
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
    getAdPreview: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
            creativeId: string;
            teamId?: string | undefined;
        };
        output: {
            unsupported: boolean;
            html: string[];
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
            teamId?: string | undefined;
        };
        output: {
            success: true;
            timeRange: {
                since: string;
                until: string;
            };
            daily: (InsightTotals & {
                date: string;
            })[];
            device: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            placement: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            servingLocation: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            companySize: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            seniority: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            jobFunction: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
            industry: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[] | undefined;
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
export {};
