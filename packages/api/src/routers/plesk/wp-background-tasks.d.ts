/** What the cancel button gets back; `message` is only set when cancel is not supported. */
type CancelTaskResult = {
    cancelled: boolean;
    cancelSupported: boolean;
    message?: string;
};
export declare const wpBackgroundTasksRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Poll task status from a WP Toolkit task URL (relative path only). */
    getByUrl: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            taskUrl: string;
            installationId: number;
        };
        output: {
            task: import("../../lib/plesk/wp-meta-parser").WpTaskPayload | null;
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
    /**
     * Attempt to cancel a running task. WP Toolkit may not support cancel on all task types;
     * returns cancelSupported: false when the server rejects the request.
     */
    cancelByUrl: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            taskUrl: string;
            installationId: number;
        };
        output: CancelTaskResult;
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
