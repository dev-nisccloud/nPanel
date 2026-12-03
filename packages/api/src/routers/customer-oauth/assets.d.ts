/**
 * Customer OAuth Assets Router
 * Manages platform assets (pages, ad accounts, etc.)
 */
export declare const customerOAuthAssetsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * List all assets for current user
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            connectionId?: string | undefined;
            platform?: "meta_facebook" | "meta_instagram" | "google_ads" | "linkedin_ads" | undefined;
            assetType?: string | undefined;
            isActive?: boolean | undefined;
            teamId?: string | undefined;
        } | undefined;
        output: {
            assetAccessToken: undefined;
        }[];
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
    /**
     * Get single asset details
     */
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
        };
        output: {
            assetAccessToken: undefined;
            connection: any;
            usageCount: number;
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
    /**
     * Refresh asset data from platform
     */
    refresh: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            assetId: string;
        };
        output: {
            success: boolean;
            asset: import("../../lib/meta-oauth-provider").MetaPlatformAsset;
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
    /**
     * Activate/deactivate asset
     */
    setActive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            assetId: string;
            isActive: boolean;
        };
        output: {
            success: boolean;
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
    /**
     * Bulk activate/deactivate assets
     */
    bulkSetActive: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            assetIds: string[];
            isActive: boolean;
        };
        output: {
            success: boolean;
            updatedCount: number;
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
    /**
     * Remove an imported asset and the rows that belong to it.
     * Child assets, mappings, activity logs, and webhooks go with it.
     * A linked Meta ads account is removed only when no other asset still points at it.
     */
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            assetId: string;
        };
        output: {
            success: boolean;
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
    /**
     * Get assets grouped by type
     */
    getByType: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            [x: string]: any;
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
    /**
     * Organization link for the ad account the user is viewing.
     */
    organizationLink: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            assetId: string;
        };
        output: {
            assetId: any;
            assetName: any;
            teamId: any;
            teamName: any;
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
    /**
     * Link the active ad account to an existing organization. One-time.
     */
    linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            assetId: string;
            teamId: string;
        };
        output: {
            success: true;
            teamId: string;
            teamName: string;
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
