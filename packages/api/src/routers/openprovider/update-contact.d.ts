/**
 * Update contact details, or replace a handler with a new customer.
 * applyToAll writes every supported role. A per-role save of a shared handle
 * creates a new customer so the other roles keep the original contact.
 */
export declare const updateContactProcedure: import("@trpc/server").TRPCMutationProcedure<{
    input: {
        domainId: number;
        domain: string;
        intent: "replace" | "update";
        contact: {
            first_name: string;
            last_name: string;
            email: string;
            phone: string;
            street: string;
            city: string;
            zipcode: string;
            country: string;
            company_name?: string | undefined;
            fax?: string | undefined;
            number?: string | undefined;
            state?: string | undefined;
        };
        applyToAll?: boolean | undefined;
        role?: "owner" | "admin" | "billing" | "tech" | undefined;
        teamSlug?: string | undefined;
    };
    output: {
        success: boolean;
        method: "replace";
        handle: string;
        usedTrade: boolean;
        emailVerificationStarted: boolean;
        split: boolean;
    } | {
        success: boolean;
        method: "update";
        handle: string;
        emailVerificationStarted: boolean;
        split: boolean;
        usedTrade: boolean;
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
