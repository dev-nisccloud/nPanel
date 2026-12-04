type PresencePerson = {
    id: string;
    name: string;
    email: string;
    role: string;
    lastLoginAt: string | null;
    lastActiveAt: string | null;
    isOnline: boolean;
};
export declare const userPresenceRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * Who has nPanel open, plus the most recent sign-ins.
     * "Online" is a live session touched in the last 5 minutes.
     * Impersonation sessions are ignored so a customer does not look online
     * while a super admin is signed in as them.
     */
    snapshot: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            checkedAt: string;
            onlineWindowMinutes: number;
            onlineCount: number;
            people: PresencePerson[];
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
export {};
