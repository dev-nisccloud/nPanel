export declare const notesRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            contactId?: string;
            companyId?: string;
            dealId?: string;
            isPinned?: boolean;
            createdById?: string;
            page?: number;
            limit?: number;
        };
        output: {
            data: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                content: string;
                contactId: string;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    keyPoints?: string[];
                    actionItems?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    topics?: string[];
                };
                companyId: string;
                dealId: string;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
            contactId: string;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            };
            companyId: string;
            dealId: string;
            isPinned: boolean;
            company: {
                id: string;
                name: string;
                email: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isActive: boolean;
                createdById: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                phone: string;
                linkedinUrl: string;
                lastSyncedAt: Date;
                size: string;
                industry: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                website: string;
                twitterUrl: string;
                facebookUrl: string;
                annualRevenue: string;
                customFields: Record<string, any>;
                aiInsights: {
                    [key: string]: any;
                    summary?: string;
                    keyTopics?: string[];
                    sentiment?: "positive" | "neutral" | "negative";
                    nextBestAction?: string;
                    enrichedData?: Record<string, any>;
                    lastAnalyzedAt?: string;
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                ownerId: string;
            };
            contact: {
                id: string;
                email: string;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                createdById: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                title: string;
                phone: string;
                fullName: string;
                linkedinUrl: string;
                lastSyncedAt: Date;
                firstName: string;
                lastName: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                whatsapp: string;
                twitterUrl: string;
                facebookUrl: string;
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
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                ownerId: string;
                companyId: string;
                mobilePhone: string;
                department: string;
                seniority: string;
                leadSource: string;
                leadStatus: string;
            };
            deal: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isActive: boolean;
                createdById: string;
                amount: string;
                currency: string;
                lastSyncedAt: Date;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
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
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                ownerId: string;
                companyId: string;
                pipelineId: string;
                probability: number;
                primaryContactId: string;
                npanelTeamId: string;
                stageId: string;
                expectedRevenue: string;
                expectedCloseDate: Date;
                actualCloseDate: Date;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string;
            };
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            content: string;
            contactId?: string;
            companyId?: string;
            dealId?: string;
            isPinned?: boolean;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            createdById: string;
            content: string;
            contactId: string;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            };
            companyId: string;
            dealId: string;
            isPinned: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            content: string;
            isPinned?: boolean;
        };
        output: {
            id: string;
            content: string;
            contactId: string;
            companyId: string;
            dealId: string;
            isPinned: boolean;
            aiInsights: {
                [key: string]: any;
                summary?: string;
                keyPoints?: string[];
                actionItems?: string[];
                sentiment?: "positive" | "neutral" | "negative";
                topics?: string[];
            };
            createdById: string;
            createdAt: Date;
            updatedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            success: boolean;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
