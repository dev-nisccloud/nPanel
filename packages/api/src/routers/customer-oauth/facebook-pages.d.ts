/**
 * Facebook Pages imported for Social Media Ads.
 * Separate from ad accounts stored on customer_platform_asset.
 */
export declare const customerOAuthFacebookPagesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            teamId?: string | undefined;
        } | undefined;
        output: {
            id: string;
            connectionId: string;
            pageId: string;
            name: string;
            username: string | null;
            category: string | null;
            pictureUrl: string | null;
            teamId: string | null;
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
    importPages: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            connectionId: string;
            selectedPageIds: string[];
        };
        output: {
            imported: number;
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
    details: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pageId: string;
            timeRange?: {
                since: string;
                until: string;
            } | undefined;
            teamId?: string | undefined;
        };
        output: {
            profile: import("../../lib/meta-oauth-provider").FacebookPageProfile;
            insights: import("../../lib/meta-oauth-provider").FacebookPageInsights;
            posts: import("../../lib/meta-oauth-provider").FacebookPagePost[];
            timeRange: {
                since: string;
                until: string;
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
    organizationLink: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            pageId: string;
        };
        output: {
            pageId: string;
            pageName: string;
            teamId: string | null;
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
    linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            pageId: string;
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
