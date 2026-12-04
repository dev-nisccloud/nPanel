export declare const emailMarketingAudiencesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            description?: string | null | undefined;
            teamId?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            userId: string | null;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            contactsCount: number;
            subscribedCount: number;
            unsubscribedCount: number;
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
            name: string;
            description: string | null;
            userId: string | null;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            contactsCount: number;
            subscribedCount: number;
            unsubscribedCount: number;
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
            teamId?: string | null | undefined;
            search?: string | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            audiences: {
                id: string;
                name: string;
                description: string | null;
                userId: string | null;
                teamId: string | null;
                createdAt: Date;
                updatedAt: Date;
                contactsCount: number;
            }[];
            total: number;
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            description?: string | null | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            userId: string | null;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            contactsCount: number;
            subscribedCount: number;
            unsubscribedCount: number;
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
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    addContact: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            audienceId: string;
            name?: string | null | undefined;
            phoneNumber?: string | null | undefined;
            emailAddress?: string | null | undefined;
            description?: string | null | undefined;
            company?: string | null | undefined;
            status?: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | undefined;
        };
        output: {
            id: string;
            audienceId: string;
            name: string | null;
            phoneNumber: string | null;
            emailAddress: string | null;
            description: string | null;
            company: string | null;
            status: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | null;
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
    addContactsBulk: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            audienceId: string;
            contacts: {
                name?: string | null | undefined;
                phoneNumber?: string | null | undefined;
                emailAddress?: string | null | undefined;
                description?: string | null | undefined;
                company?: string | null | undefined;
                status?: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | null | undefined;
            }[];
        };
        output: {
            added: number;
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
    updateContact: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            audienceId: string;
            name?: string | null | undefined;
            phoneNumber?: string | null | undefined;
            emailAddress?: string | null | undefined;
            description?: string | null | undefined;
            company?: string | null | undefined;
            status?: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | null | undefined;
        };
        output: {
            id: string;
            audienceId: string;
            name: string | null;
            phoneNumber: string | null;
            emailAddress: string | null;
            description: string | null;
            company: string | null;
            status: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | null;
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
    deleteContact: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            audienceId: string;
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
    deleteAllContacts: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            audienceId: string;
        };
        output: {
            deleted: number;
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
    listContacts: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            audienceId: string;
            search?: string | undefined;
            status?: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | undefined;
            from?: unknown;
            to?: unknown;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            contacts: {
                id: string;
                audienceId: string;
                name: string | null;
                phoneNumber: string | null;
                emailAddress: string | null;
                description: string | null;
                company: string | null;
                status: "SUBSCRIBED" | "BOUNCED" | "COMPLAINED" | "UNSUBSCRIBED" | null;
                createdAt: Date;
                updatedAt: Date;
            }[];
            total: number;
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
