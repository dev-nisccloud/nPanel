export declare const zeepoAiCloudPlansRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            kind: "dedicated" | "vds" | "vps";
            search?: string | undefined;
            limit?: number | undefined;
            cursor?: number | undefined;
            ramGb?: number | undefined;
            cores?: number | undefined;
            cpu?: "intel" | "amd" | undefined;
            diskGb?: number | undefined;
            location?: string | undefined;
        };
        output: import("../../lib/agent-internal-tools").CloudPlansResult;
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
