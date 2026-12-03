/**
 * Review queue for website leads that screening held back.
 *
 * Staff either approve a lead (it then enters its service pipeline exactly like a clean
 * lead) or mark it as spam. A decision also protects later leads: an approved sender is not
 * screened again, and a spam sender or domain raises the score of the next lead from it.
 */
export declare const leadReviewRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    counts: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            review: number;
            spam: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            status?: "Needs review" | "Spam";
        };
        output: {
            id: string;
            fullName: string;
            email: string;
            phone: string;
            receivedAt: Date;
            score: number;
            reasons: import("../../lib/lead-scoring").LeadSignal[];
            domainAgeDays: number;
            repeatSubmissions: number;
            company: string;
            service: string;
            budget: string;
            message: string;
            channel: string;
            canApprove: boolean;
        }[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    markSpam: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            contactId: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
