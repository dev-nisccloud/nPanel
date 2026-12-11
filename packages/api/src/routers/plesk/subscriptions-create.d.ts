export declare const subscriptionsCreateRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            name: string;
            ownerId: number;
            hostingType?: "none" | "vrt_hst" | "standard" | undefined;
            ipAddress?: string | undefined;
            status?: number | undefined;
            description?: string | undefined;
            adminDescription?: string | undefined;
            planName?: string | undefined;
            planGuid?: string | undefined;
            planExternalId?: string | undefined;
            limitsXml?: string | undefined;
            permsXml?: string | undefined;
            prefsXml?: string | undefined;
            ipPoolXml?: string | undefined;
        };
        output: {
            raw: string;
            parsed: unknown;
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
