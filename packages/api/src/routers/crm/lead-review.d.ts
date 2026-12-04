/**
 * Review queue for website leads that screening held back.
 *
 * Staff either approve a lead (it then enters its service pipeline exactly like a clean
 * lead) or mark it as spam. A decision also protects later leads: an approved sender is not
 * screened again, and a spam sender or domain raises the score of the next lead from it.
 */
export declare const leadReviewRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    counts: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            review: number;
            spam: number;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            status?: "Needs review" | "Spam" | undefined;
        };
        output: {
            id: string;
            fullName: string;
            email: string | null;
            phone: string | null;
            receivedAt: Date;
            score: number;
            reasons: import("../../lib/lead-scoring").LeadSignal[];
            domainAgeDays: number | null;
            repeatSubmissions: number;
            company: string | null;
            service: string | null;
            budget: string | null;
            message: string | null;
            channel: string | null;
            canApprove: boolean;
        }[];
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
    /** Treat a held lead as genuine: create its company and deal and stop screening this sender. */
    approve: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            contactId: string;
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
    markSpam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            contactId: string;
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
}>>;
