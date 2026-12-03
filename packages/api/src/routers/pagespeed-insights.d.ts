import { type PageSpeedFormattedResult } from "@npanel/db/schema/pagespeed-insights";
type PageSpeedSiteResult = {
    siteUrl: string;
    cached: boolean;
    capturedAt: string | null;
    desktop: PageSpeedFormattedResult | null;
    mobile: PageSpeedFormattedResult | null;
    desktopError?: string;
    mobileError?: string;
};
export declare const pagespeedInsightsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("..").Context;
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
    getPageSpeed: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            url: string;
        };
        output: PageSpeedSiteResult;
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
    runPageSpeed: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            url: string;
        };
        output: PageSpeedSiteResult;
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
