export declare const etimsAuthRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Get current eTIMS configuration status.
     * Used by the frontend to know if the device is initialized.
     */
    getConfiguration: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            isInitialized: boolean;
            config: null;
        } | {
            isInitialized: boolean;
            config: {
                kraPin: string;
                branchId: string;
                deviceSerialNumber: string;
                isSandbox: boolean;
                sdcId: string | null;
                updatedAt: Date;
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
