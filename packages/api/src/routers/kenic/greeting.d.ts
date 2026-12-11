/**
 * KENIC EPP greeting router.
 * Connect to the registry and confirm the server greeting arrived.
 * The greeting itself stays on the server.
 */
export declare const kenicGreetingRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Connect to KENIC EPP and confirm the server greeting arrived.
     * No login is required; the greeting is sent immediately on connect.
     * The greeting itself stays on the server. No screen calls this.
     */
    getGreeting: import("@trpc/server").TRPCQueryProcedure<{
        input: Record<string, never> | undefined;
        output: {
            received: boolean;
            configUsed: {
                host: string;
                port: number;
                timeoutMs: number;
                tlsServername: string | null;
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
}>>;
