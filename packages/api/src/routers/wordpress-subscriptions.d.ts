export declare const wordpressSubscriptionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getDetailWithSubscription: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            installation: any;
            subscription: {
                id: string;
                teamId: string | null;
                installationId: number;
                hostingSubscriptionId: string | null;
                createdAt: Date;
                updatedAt: Date;
            } | null;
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
    getByInstallationId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            installationId: number;
        };
        output: {
            id: string;
            teamId: string | null;
            installationId: number;
            hostingSubscriptionId: string | null;
            createdAt: Date;
            updatedAt: Date;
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
    linkToTeam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId: string;
            installationId: number;
            hostingPlanId?: string | undefined;
        };
        output: {
            success: boolean;
            id: string;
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
    unlinkFromTeam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
        };
        output: {
            success: boolean;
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
    updateSubscription: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            subscriptionId: string;
            hostingPlanId?: string | undefined;
        };
        output: {
            success: boolean;
            id: string;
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
