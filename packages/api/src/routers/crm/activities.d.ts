export declare const activitiesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            activityType?: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms" | undefined;
            isCompleted?: boolean | undefined;
            scheduledFrom?: unknown;
            scheduledTo?: unknown;
            createdById?: string | undefined;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
        };
        output: {
            data: {
                duration: number | null;
                id: string;
                location: string | null;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                subject: string;
                scheduledAt: Date | null;
                completedAt: Date | null;
                contactId: string | null;
                customFields: Record<string, any>;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    keyPoints?: string[];
                    actionItems?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    transcription?: string;
                    topics?: string[];
                    nextSteps?: string[];
                    lastAnalyzedAt?: string;
                } | null;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                companyId: string | null;
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                dealId: string | null;
                participants: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[] | null;
                outcome: string | null;
                isCompleted: boolean;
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
            duration: number | null;
            id: string;
            location: string | null;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            subject: string;
            scheduledAt: Date | null;
            completedAt: Date | null;
            contactId: string | null;
            customFields: Record<string, any>;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                transcription?: string;
                topics?: string[];
                nextSteps?: string[];
                lastAnalyzedAt?: string;
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
            companyId: string | null;
            activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
            dealId: string | null;
            participants: {
                userId?: string;
                email?: string;
                name?: string;
                role?: string;
            }[] | null;
            outcome: string | null;
            isCompleted: boolean;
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
            activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
            subject: string;
            description?: string | null | undefined;
            contactId?: string | null | undefined;
            companyId?: string | null | undefined;
            dealId?: string | null | undefined;
            duration?: number | null | undefined;
            location?: string | null | undefined;
            scheduledAt?: unknown;
            participants?: {
                userId?: string | undefined;
                email?: string | undefined;
                name?: string | undefined;
                role?: string | undefined;
            }[] | undefined;
            outcome?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
        };
        output: {
            duration: number | null;
            id: string;
            location: string | null;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            subject: string;
            scheduledAt: Date | null;
            completedAt: Date | null;
            contactId: string | null;
            customFields: Record<string, any>;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                transcription?: string;
                topics?: string[];
                nextSteps?: string[];
                lastAnalyzedAt?: string;
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
            companyId: string | null;
            activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
            dealId: string | null;
            participants: {
                userId?: string;
                email?: string;
                name?: string;
                role?: string;
            }[] | null;
            outcome: string | null;
            isCompleted: boolean;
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
            activityType?: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms" | undefined;
            subject?: string | undefined;
            description?: string | null | undefined;
            contactId?: string | null | undefined;
            companyId?: string | null | undefined;
            dealId?: string | null | undefined;
            duration?: number | null | undefined;
            location?: string | null | undefined;
            scheduledAt?: unknown;
            participants?: {
                userId?: string | undefined;
                email?: string | undefined;
                name?: string | undefined;
                role?: string | undefined;
            }[] | undefined;
            outcome?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
        };
        output: {
            id: string;
            activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
            subject: string;
            description: string | null;
            contactId: string | null;
            companyId: string | null;
            dealId: string | null;
            duration: number | null;
            location: string | null;
            scheduledAt: Date | null;
            completedAt: Date | null;
            participants: {
                userId?: string;
                email?: string;
                name?: string;
                role?: string;
            }[] | null;
            outcome: string | null;
            isCompleted: boolean;
            customFields: Record<string, any>;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                transcription?: string;
                topics?: string[];
                nextSteps?: string[];
                lastAnalyzedAt?: string;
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
}>>;
