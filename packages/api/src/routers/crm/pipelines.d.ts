export declare const pipelinesRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /** Creates any missing Nisc service pipelines with their stages. Safe to run again. */
    setupServicePipelines: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            created: string[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    /** Owners who take turns receiving new leads, and the first-reply target in business minutes. */
    updateSettings: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            ownerIds: string[];
            replyWithinMinutes: number;
        };
        output: {
            id: string;
            name: string;
            description: string;
            isDefault: boolean;
            isActive: boolean;
            displayOrder: number;
            settings: import("@npanel/db/schema").CrmPipelineSettings;
            createdById: string;
            createdAt: Date;
            updatedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number;
            limit?: number;
        };
        output: {
            data: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isActive: boolean;
                createdById: string;
                isDefault: boolean;
                settings: import("@npanel/db/schema").CrmPipelineSettings;
                displayOrder: number;
                stages: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    isActive: boolean;
                    color: string;
                    displayOrder: number;
                    aiConfig: {
                        [key: string]: any;
                        autoActions?: string[];
                        requiredFields?: string[];
                        suggestions?: string[];
                    };
                    pipelineId: string;
                    probability: number;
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
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            isActive: boolean;
            createdById: string;
            isDefault: boolean;
            settings: import("@npanel/db/schema").CrmPipelineSettings;
            displayOrder: number;
            deals: {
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
                primaryContact: {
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
                stage: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    isActive: boolean;
                    color: string;
                    displayOrder: number;
                    aiConfig: {
                        [key: string]: any;
                        autoActions?: string[];
                        requiredFields?: string[];
                        suggestions?: string[];
                    };
                    pipelineId: string;
                    probability: number;
                };
            }[];
            stages: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isActive: boolean;
                color: string;
                displayOrder: number;
                aiConfig: {
                    [key: string]: any;
                    autoActions?: string[];
                    requiredFields?: string[];
                    suggestions?: string[];
                };
                pipelineId: string;
                probability: number;
            }[];
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            description?: string;
            isDefault?: boolean;
            displayOrder?: number;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            isActive: boolean;
            createdById: string;
            isDefault: boolean;
            settings: import("@npanel/db/schema").CrmPipelineSettings;
            displayOrder: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string;
            description?: string;
            isDefault?: boolean;
            displayOrder?: number;
        };
        output: {
            id: string;
            name: string;
            description: string;
            isDefault: boolean;
            isActive: boolean;
            displayOrder: number;
            settings: import("@npanel/db/schema").CrmPipelineSettings;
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
    createStage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            pipelineId: string;
            name: string;
            description?: string;
            probability?: number;
            displayOrder?: number;
            color?: string;
            aiConfig?: Record<string, any>;
        };
        output: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            isActive: boolean;
            color: string;
            displayOrder: number;
            aiConfig: {
                [key: string]: any;
                autoActions?: string[];
                requiredFields?: string[];
                suggestions?: string[];
            };
            pipelineId: string;
            probability: number;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    updateStage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            pipelineId?: string;
            name?: string;
            description?: string;
            probability?: number;
            displayOrder?: number;
            color?: string;
            aiConfig?: Record<string, any>;
        };
        output: {
            id: string;
            pipelineId: string;
            name: string;
            description: string;
            probability: number;
            displayOrder: number;
            color: string;
            isActive: boolean;
            aiConfig: {
                [key: string]: any;
                autoActions?: string[];
                requiredFields?: string[];
                suggestions?: string[];
            };
            createdAt: Date;
            updatedAt: Date;
        };
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    deleteStage: import("@trpc/server").TRPCMutationProcedure<{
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
