/**
 * KENIC EPP domain transfer (RFC 5731, op="request").
 * Initiates transfer of a domain to us (gaining registrar). Auth code must be obtained from current registrar.
 */
export declare const kenicDomainTransferRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    request: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            authCode: string;
            roid?: string | undefined;
            period?: number | undefined;
        };
        output: import("../../lib/kenic-transfer-request").ExecuteKenicTransferResult;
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
