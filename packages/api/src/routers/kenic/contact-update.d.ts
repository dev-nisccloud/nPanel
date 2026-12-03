/**
 * Agency super admin: update or replace registrant, admin, tech, and billing.
 * A customer team member can update details only.
 */
export declare const kenicContactUpdateRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domain: string;
            intent: "replace" | "update";
            contact: {
                name: string;
                street: string;
                city: string;
                pc: string;
                country: string;
                voice: string;
                email: string;
                org?: string | undefined;
                sp?: string | undefined;
                fax?: string | undefined;
            };
            applyToAll?: boolean | undefined;
            role?: "owner" | "admin" | "tech" | "billing" | undefined;
            teamSlug?: string | undefined;
        };
        output: {
            success: boolean;
            method: "replace";
            contactId: string;
            split: boolean;
        } | {
            success: boolean;
            method: "update";
            contactId: string;
            split: boolean;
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
