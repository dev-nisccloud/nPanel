export declare const wpInstallRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    install: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domainName: string;
            username: string;
            adminEmail: string;
            adminPassword: string;
            wpVersion?: string | undefined;
            siteTitle?: string | undefined;
            language?: string | undefined;
            protocol?: "http" | "https" | undefined;
            databaseName?: string | undefined;
            dbUser?: string | undefined;
        };
        output: {
            success: boolean;
            data: any;
            message: string;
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
