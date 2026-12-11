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
            status?: "completed" | "todo" | "in_progress" | "cancelled" | undefined;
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
                status: "completed" | "todo" | "in_progress" | "cancelled";
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                createdById: string;
                title: string;
                dueDate: Date | null;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                lastSyncedAt: Date | null;
                completedAt: Date | null;
                contactId: string | null;
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                customFields: Record<string, any>;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                companyId: string | null;
                dealId: string | null;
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
                    id: string;
                    name: string;
                };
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
            status: "completed" | "todo" | "in_progress" | "cancelled";
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            createdById: string;
            title: string;
            dueDate: Date | null;
            priority: "low" | "medium" | "high" | "urgent";
            assignedToId: string;
            lastSyncedAt: Date | null;
            completedAt: Date | null;
            contactId: string | null;
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
            customFields: Record<string, any>;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            companyId: string | null;
            dealId: string | null;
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
                id: string;
                name: string;
                email: string | null;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                isActive: boolean;
                createdById: string;
                addressLine1: string | null;
                addressLine2: string | null;
                city: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
                phone: string | null;
                linkedinUrl: string | null;
                lastSyncedAt: Date | null;
                size: string | null;
                industry: string | null;
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                website: string | null;
                twitterUrl: string | null;
                facebookUrl: string | null;
                annualRevenue: string | null;
                customFields: Record<string, any>;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    keyTopics?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    nextBestAction?: string;
                    enrichedData?: Record<string, any>;
                    lastAnalyzedAt?: string;
                } | null;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                ownerId: string;
            } | null;
            contact: {
                id: string;
                email: string | null;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                createdById: string;
                addressLine1: string | null;
                addressLine2: string | null;
                city: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
                title: string | null;
                phone: string | null;
                fullName: string;
                linkedinUrl: string | null;
                lastSyncedAt: Date | null;
                firstName: string;
                lastName: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                whatsapp: string | null;
                twitterUrl: string | null;
                facebookUrl: string | null;
                customFields: Record<string, any>;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    personality?: string;
                    interests?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    engagementScore?: number;
                    nextBestAction?: string;
                    enrichedData?: Record<string, any>;
                    lastAnalyzedAt?: string;
                } | null;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                ownerId: string;
                companyId: string | null;
                mobilePhone: string | null;
                department: string | null;
                seniority: string | null;
                leadSource: string | null;
                leadStatus: string | null;
            } | null;
            deal: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string | null;
                isActive: boolean;
                createdById: string;
                amount: string | null;
                currency: string;
                lastSyncedAt: Date | null;
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                customFields: Record<string, any>;
                aiInsights: {
                    [key: string]: any;
                    winProbability?: number;
                    riskFactors?: string[];
                    opportunities?: string[];
                    nextBestAction?: string;
                    competitorAnalysis?: Record<string, any>;
                    dealScore?: number;
                    recommendedStage?: string;
                    lastAnalyzedAt?: string;
                } | null;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                ownerId: string;
                companyId: string | null;
                pipelineId: string;
                probability: number | null;
                primaryContactId: string | null;
                npanelTeamId: string | null;
                stageId: string;
                expectedRevenue: string | null;
                expectedCloseDate: Date | null;
                actualCloseDate: Date | null;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string | null;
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            title: string;
            assignedToId: string;
            description?: string | null | undefined;
            status?: "completed" | "todo" | "in_progress" | "cancelled" | undefined;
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
            status: "completed" | "todo" | "in_progress" | "cancelled";
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            createdById: string;
            title: string;
            dueDate: Date | null;
            priority: "low" | "medium" | "high" | "urgent";
            assignedToId: string;
            lastSyncedAt: Date | null;
            completedAt: Date | null;
            contactId: string | null;
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
            customFields: Record<string, any>;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            companyId: string | null;
            dealId: string | null;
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
            status?: "completed" | "todo" | "in_progress" | "cancelled" | undefined;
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
            status: "completed" | "todo" | "in_progress" | "cancelled";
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
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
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
            status: "completed" | "todo" | "in_progress" | "cancelled";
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
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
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
