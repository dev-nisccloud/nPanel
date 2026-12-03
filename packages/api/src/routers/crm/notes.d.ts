export declare const notesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            contactId?: string | undefined;
            companyId?: string | undefined;
            dealId?: string | undefined;
            isPinned?: boolean | undefined;
            createdById?: string | undefined;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: {
            data: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                contactId: string | null;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    keyPoints?: string[];
                    actionItems?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    topics?: string[];
                } | null;
                companyId: string | null;
                dealId: string | null;
                content: string;
                isPinned: boolean;
                createdBy: {
                    id: any;
                    name: any;
                } | {
                    id: any;
                    name: any;
                }[];
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
                hasMore: boolean;
                hasPrevious: boolean;
            };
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
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            contactId: string | null;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            } | null;
            companyId: string | null;
            dealId: string | null;
            content: string;
            isPinned: boolean;
            company: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
            contact: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
            deal: {
                [x: string]: any;
            } | {
                [x: string]: any;
            }[] | null;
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
            content: string;
            contactId?: string | null | undefined;
            companyId?: string | null | undefined;
            dealId?: string | null | undefined;
            isPinned?: boolean | undefined;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            contactId: string | null;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            } | null;
            companyId: string | null;
            dealId: string | null;
            content: string;
            isPinned: boolean;
        } | undefined;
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
            content: string;
            isPinned?: boolean | undefined;
        };
        output: {
            id: string;
            content: string;
            contactId: string | null;
            companyId: string | null;
            dealId: string | null;
            isPinned: boolean;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            } | null;
            createdById: string;
            createdAt: Date;
            updatedAt: Date;
        } | undefined;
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
}>>;
