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
                content: string;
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
                isPinned: boolean;
                createdBy: {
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
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            content: string;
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
            isPinned: boolean;
            company: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                industry: string | null;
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
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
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
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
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
            content: string;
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
