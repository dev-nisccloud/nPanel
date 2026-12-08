/**
 * Google Ads for a customer-connected account.
 * OAuth uses the Google Ads scope plus profile scopes. API calls also send the
 * app developer token. A manager account is expanded into the client customers
 * that hold campaigns.
 */
import type { MetaUserProfile } from "../../lib/meta-oauth-provider";
export declare const GOOGLE_ADS_SCOPES: string[];
type SelectableAsset = {
    platformAssetId: string;
    assetType: "google_ad_account";
    name: string;
    businessId: string | null;
    businessName: string | null;
    metadata: {
        currency: string | null;
        timezone: string | null;
        account_status: string;
    };
};
type GoogleAdView = {
    id: string;
    name: string;
    status: string;
    type: string | null;
    finalUrl: string | null;
    media: {
        kind: "image" | "video";
        url: string;
        previewUrl: string;
    } | null;
    insights: {
        impressions: number;
        clicks: number;
        spend: number;
        ctr: string;
        cpc: number | null;
        conversions: number;
        results: number;
        costPerResult: number | null;
    };
};
export declare function googleAuthorizeUrl(redirectUri: string, state: string): string;
export declare function exchangeGoogleCode(code: string, redirectUri: string): Promise<{
    accessToken: string;
    refreshToken: string | null;
    expiresIn: number;
    scopes: string[];
    profile: MetaUserProfile;
}>;
export declare function listGoogleSelectableAssets(refreshToken: string): Promise<SelectableAsset[]>;
export declare const customerOAuthGoogleRouter: import("@trpc/server").TRPCBuiltRouter<{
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
                name: any;
                status: string;
                objective: string;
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
                    results: number;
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
                name: any;
                status: string;
                objective: string;
                startTime: string | null;
                stopTime: string | null;
                dailyBudget: number | null;
                budgetPeriod: string | null;
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    results: number;
                    costPerResult: number | null;
                } | null;
                targeting: {
                    label: string;
                    values: string;
                }[];
            };
            structure: "ad_groups" | "asset_groups";
            adSets: {
                id: string;
                name: any;
                status: string;
                unitCost: null;
                finalUrl: string | null;
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    results: number;
                    costPerResult: number | null;
                } | null;
                ads: GoogleAdView[];
            }[] | {
                id: string;
                name: any;
                status: string;
                unitCost: number | null;
                finalUrl: null;
                insights: {
                    impressions: number;
                    clicks: number;
                    spend: number;
                    ctr: string;
                    cpc: number | null;
                    conversions: number;
                    results: number;
                    costPerResult: number | null;
                } | null;
                ads: GoogleAdView[];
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
            daily: {
                date: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[];
            device: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[];
            network: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[];
            age: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
            }[];
            gender: {
                label: string;
                impressions: number;
                clicks: number;
                spend: number;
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
export {};
