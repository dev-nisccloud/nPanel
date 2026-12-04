export declare const subdomainsCreateRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            siteId: number;
            parent: string;
            name: string;
            wwwRoot: string;
            ssh?: boolean | undefined;
            safeMode?: boolean | undefined;
            php?: string | undefined;
            cgi?: boolean | undefined;
            perl?: boolean | undefined;
            python?: boolean | undefined;
            ruby?: boolean | undefined;
            nodejs?: boolean | undefined;
            webstat?: "custom" | "none" | "awstats" | "webalizer" | "analog" | undefined;
            hosting?: {
                ipAddress?: string | undefined;
                ftpLogin?: string | undefined;
                ftpPassword?: string | undefined;
            } | undefined;
        };
        output: {
            raw: string;
            parsed: any;
            success: boolean;
            subdomainId: any;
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
