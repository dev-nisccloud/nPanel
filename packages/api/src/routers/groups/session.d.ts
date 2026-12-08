export declare const healthCheck: import("@trpc/server").TRPCQueryProcedure<{
    input: void;
    output: string;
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
export declare const privateData: import("@trpc/server").TRPCQueryProcedure<{
    input: void;
    output: {
        message: string;
        user: import("../..").SessionUser;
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
