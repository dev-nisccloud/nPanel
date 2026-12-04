export declare const cronWorkflowRunRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            jobKey?: string | undefined;
            limit?: number | undefined;
        } | undefined;
        output: {
            runs: {
                id: string;
                jobKey: string;
                name: string;
                status: string;
                version: number;
                createdAt: Date;
                updatedAt: Date;
            }[];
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            jobKey: string;
            name?: string | undefined;
            teamId?: string | undefined;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            name: string;
            version: number;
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            jobKey: string;
            name: string;
            status: string;
            version: number;
            graphStateJson: unknown;
            lastError: string | null;
            teamId: string | null;
            createdAt: string;
            updatedAt: string;
            createdById: string;
            invoices: {
                platform: string;
                invoiceId: string;
            }[];
        } | {
            id: string;
            jobKey: string;
            name: string;
            status: string;
            version: number;
            graphStateJson: Record<string, unknown> | null;
            lastError: string | null;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            invoices: {
                platform: string;
                invoiceId: string;
            }[];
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
    patch: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            status?: "completed" | "running" | "failed" | "cancelled" | "paused" | undefined;
            lastError?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            status: string;
            version: number;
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
    saveGraph: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            version: number;
            graphStateJson: Record<string, unknown>;
        };
        output: {
            version: number;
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
    recordEdgeSnapshot: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            runId: string;
            edgeId: string;
            sourceNodeId: string;
            targetNodeId: string;
            payload: Record<string, unknown>;
        };
        output: {
            ok: true;
            skipped: true;
        } | {
            ok: true;
            skipped: false;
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
    linkInvoice: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            runId: string;
            platform: "google" | "meta" | "linkedin";
            invoiceId: string;
        };
        output: {
            ok: true;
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
