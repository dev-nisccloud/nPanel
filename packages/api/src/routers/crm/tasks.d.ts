export declare const tasksRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            assignedToId?: string | undefined;
            status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
            priority?: "low" | "medium" | "high" | "urgent" | undefined;
            dueDateFrom?: unknown;
            dueDateTo?: unknown;
            createdById?: string | undefined;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
        };
        output: {
            data: {
                id: string;
                title: string;
                description: string | null;
                status: "todo" | "in_progress" | "completed" | "cancelled";
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                completedAt: Date | null;
                contactId: string | null;
                customFields: Record<string, any>;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                companyId: string | null;
                dealId: string | null;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                dueDate: Date | null;
                reminderAt: Date | null;
                reminderSent: boolean;
                aiSuggestions: {
                    [key: string]: any;
                    suggestedDueDate?: string;
                    suggestedPriority?: string;
                    suggestedAssignee?: string;
                    reasoning?: string;
                } | null;
                assignedTo: {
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
            title: string;
            description: string | null;
            status: "todo" | "in_progress" | "completed" | "cancelled";
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            completedAt: Date | null;
            contactId: string | null;
            customFields: Record<string, any>;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
            companyId: string | null;
            dealId: string | null;
            priority: "low" | "medium" | "high" | "urgent";
            assignedToId: string;
            dueDate: Date | null;
            reminderAt: Date | null;
            reminderSent: boolean;
            aiSuggestions: {
                [key: string]: any;
                suggestedDueDate?: string;
                suggestedPriority?: string;
                suggestedAssignee?: string;
                reasoning?: string;
            } | null;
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
            title: string;
            assignedToId: string;
            description?: string | null | undefined;
            status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
            priority?: "low" | "medium" | "high" | "urgent" | undefined;
            contactId?: string | null | undefined;
            companyId?: string | null | undefined;
            dealId?: string | null | undefined;
            dueDate?: unknown;
            reminderAt?: unknown;
            customFields?: Record<string, any> | undefined;
        };
        output: {
            id: string;
            title: string;
            description: string | null;
            status: "todo" | "in_progress" | "completed" | "cancelled";
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            completedAt: Date | null;
            contactId: string | null;
            customFields: Record<string, any>;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
            companyId: string | null;
            dealId: string | null;
            priority: "low" | "medium" | "high" | "urgent";
            assignedToId: string;
            dueDate: Date | null;
            reminderAt: Date | null;
            reminderSent: boolean;
            aiSuggestions: {
                [key: string]: any;
                suggestedDueDate?: string;
                suggestedPriority?: string;
                suggestedAssignee?: string;
                reasoning?: string;
            } | null;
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
            title?: string | undefined;
            description?: string | null | undefined;
            status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
            priority?: "low" | "medium" | "high" | "urgent" | undefined;
            contactId?: string | null | undefined;
            companyId?: string | null | undefined;
            dealId?: string | null | undefined;
            assignedToId?: string | undefined;
            dueDate?: unknown;
            reminderAt?: unknown;
            customFields?: Record<string, any> | undefined;
        };
        output: {
            id: string;
            title: string;
            description: string | null;
            status: "todo" | "in_progress" | "completed" | "cancelled";
            priority: "low" | "medium" | "high" | "urgent";
            contactId: string | null;
            companyId: string | null;
            dealId: string | null;
            assignedToId: string;
            dueDate: Date | null;
            completedAt: Date | null;
            reminderAt: Date | null;
            reminderSent: boolean;
            customFields: Record<string, any>;
            aiSuggestions: {
                [key: string]: any;
                suggestedDueDate?: string;
                suggestedPriority?: string;
                suggestedAssignee?: string;
                reasoning?: string;
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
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
    complete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            title: string;
            description: string | null;
            status: "todo" | "in_progress" | "completed" | "cancelled";
            priority: "low" | "medium" | "high" | "urgent";
            contactId: string | null;
            companyId: string | null;
            dealId: string | null;
            assignedToId: string;
            dueDate: Date | null;
            completedAt: Date | null;
            reminderAt: Date | null;
            reminderSent: boolean;
            customFields: Record<string, any>;
            aiSuggestions: {
                [key: string]: any;
                suggestedDueDate?: string;
                suggestedPriority?: string;
                suggestedAssignee?: string;
                reasoning?: string;
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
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
}>>;
