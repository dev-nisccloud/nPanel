/**
 * CRM Main Router
 *
 * Aggregates all CRM sub-routers with proper security and access control
 */
export declare const crmRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    companies: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                industry?: string;
                size?: string;
                ownerId?: string;
                isActive?: boolean;
                tags?: string[];
                page?: number;
                limit?: number;
                search?: string;
            };
            output: {
                data: {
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
                    createdBy: {
                        id: string;
                        name: string;
                    };
                    tags: {
                        id: string;
                        createdAt: Date;
                        tagId: string;
                        companyId: string;
                        tag: {
                            id: string;
                            name: string;
                            createdAt: Date;
                            description: string;
                            createdById: string;
                            color: string;
                        };
                    }[];
                    contacts: {
                        id: string;
                        email: string;
                        fullName: string;
                    }[];
                    owner: {
                        id: string;
                        name: string;
                        email: string;
                    };
                    deals: {
                        id: string;
                        name: string;
                        amount: string;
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
                createdBy: {
                    id: string;
                    name: string;
                };
                notes: {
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
                tags: {
                    id: string;
                    createdAt: Date;
                    tagId: string;
                    companyId: string;
                    tag: {
                        id: string;
                        name: string;
                        createdAt: Date;
                        description: string;
                        createdById: string;
                        color: string;
                    };
                }[];
                contacts: {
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
                    tags: {
                        id: string;
                        createdAt: Date;
                        tagId: string;
                        contactId: string;
                        tag: {
                            id: string;
                            name: string;
                            createdAt: Date;
                            description: string;
                            createdById: string;
                            color: string;
                        };
                    }[];
                }[];
                owner: {
                    id: string;
                    name: string;
                    email: string;
                    role: string;
                };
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
                    pipeline: {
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
                    primaryContact: {
                        id: string;
                        fullName: string;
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
                activities: {
                    duration: number;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    createdById: string;
                    subject: string;
                    location: string;
                    lastSyncedAt: Date;
                    completedAt: Date;
                    scheduledAt: Date;
                    contactId: string;
                    outcome: string;
                    syncStatus: "pending" | "failed" | "synced" | "disabled";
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
                    };
                    externalId: string;
                    externalSystem: string;
                    externalData: Record<string, any>;
                    companyId: string;
                    activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                    dealId: string;
                    participants: {
                        userId?: string;
                        email?: string;
                        name?: string;
                        role?: string;
                    }[];
                    isCompleted: boolean;
                    createdBy: {
                        id: string;
                        name: string;
                    };
                }[];
                tasks: {
                    id: string;
                    status: "completed" | "todo" | "in_progress" | "cancelled";
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    createdById: string;
                    title: string;
                    dueDate: Date;
                    priority: "low" | "medium" | "high" | "urgent";
                    assignedToId: string;
                    lastSyncedAt: Date;
                    completedAt: Date;
                    contactId: string;
                    syncStatus: "pending" | "failed" | "synced" | "disabled";
                    customFields: Record<string, any>;
                    externalId: string;
                    externalSystem: string;
                    externalData: Record<string, any>;
                    companyId: string;
                    dealId: string;
                    reminderAt: Date;
                    reminderSent: boolean;
                    aiSuggestions: {
                        [key: string]: any;
                        suggestedDueDate?: string;
                        suggestedPriority?: string;
                        suggestedAssignee?: string;
                        reasoning?: string;
                    };
                    assignedTo: {
                        id: string;
                        name: string;
                    };
                }[];
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                website?: string;
                industry?: string;
                size?: string;
                description?: string;
                email?: string;
                phone?: string;
                addressLine1?: string;
                addressLine2?: string;
                city?: string;
                state?: string;
                country?: string;
                postalCode?: string;
                linkedinUrl?: string;
                twitterUrl?: string;
                facebookUrl?: string;
                annualRevenue?: string;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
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
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                name?: string;
                website?: string;
                industry?: string;
                size?: string;
                description?: string;
                email?: string;
                phone?: string;
                addressLine1?: string;
                addressLine2?: string;
                city?: string;
                state?: string;
                country?: string;
                postalCode?: string;
                linkedinUrl?: string;
                twitterUrl?: string;
                facebookUrl?: string;
                annualRevenue?: string;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
                id: string;
                name: string;
                website: string;
                industry: string;
                size: string;
                description: string;
                email: string;
                phone: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                linkedinUrl: string;
                twitterUrl: string;
                facebookUrl: string;
                annualRevenue: string;
                isActive: boolean;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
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
        restore: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                name: string;
                website: string;
                industry: string;
                size: string;
                description: string;
                email: string;
                phone: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                linkedinUrl: string;
                twitterUrl: string;
                facebookUrl: string;
                annualRevenue: string;
                isActive: boolean;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
                createdAt: Date;
                updatedAt: Date;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
                page?: number;
                limit?: number;
            };
            output: {
                data: {
                    id: string;
                    createdAt: Date;
                    ipAddress: string;
                    userAgent: string;
                    description: string;
                    createdById: string;
                    action: string;
                    metadata: Record<string, any>;
                    entityType: "company" | "contact" | "deal" | "activity" | "task";
                    entityId: string;
                    changes: {
                        field: string;
                        oldValue: any;
                        newValue: any;
                    }[];
                    createdBy: {
                        id: string;
                        name: string;
                        email: string;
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
        getIndustries: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: string[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        getSizes: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: string[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    contacts: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                companyId?: string;
                withoutCompany?: boolean;
                ownerId?: string;
                leadStatus?: string;
                leadSource?: string;
                isActive?: boolean;
                tags?: string[];
                page?: number;
                limit?: number;
                search?: string;
            };
            output: {
                data: {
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
                    tags: {
                        id: string;
                        createdAt: Date;
                        tagId: string;
                        contactId: string;
                        tag: {
                            id: string;
                            name: string;
                            color: string;
                        };
                    }[];
                    company: {
                        id: string;
                        name: string;
                    };
                    deals: {
                        id: string;
                        name: string;
                        amount: string;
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
                tags: {
                    id: string;
                    createdAt: Date;
                    tagId: string;
                    contactId: string;
                    tag: {
                        id: string;
                        name: string;
                        createdAt: Date;
                        description: string;
                        createdById: string;
                        color: string;
                    };
                }[];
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
                owner: {
                    id: string;
                    name: string;
                    email: string;
                };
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
                    pipeline: {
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
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                firstName: string;
                lastName: string;
                title?: string;
                companyId?: string;
                email?: string;
                phone?: string;
                mobilePhone?: string;
                whatsapp?: string;
                addressLine1?: string;
                addressLine2?: string;
                city?: string;
                state?: string;
                country?: string;
                postalCode?: string;
                linkedinUrl?: string;
                twitterUrl?: string;
                facebookUrl?: string;
                department?: string;
                seniority?: string;
                leadSource?: string;
                leadStatus?: string;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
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
            } | {
                reused: boolean;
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
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                firstName?: string;
                lastName?: string;
                title?: string;
                companyId?: string;
                email?: string;
                phone?: string;
                mobilePhone?: string;
                whatsapp?: string;
                addressLine1?: string;
                addressLine2?: string;
                city?: string;
                state?: string;
                country?: string;
                postalCode?: string;
                linkedinUrl?: string;
                twitterUrl?: string;
                facebookUrl?: string;
                department?: string;
                seniority?: string;
                leadSource?: string;
                leadStatus?: string;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
                id: string;
                firstName: string;
                lastName: string;
                fullName: string;
                title: string;
                companyId: string;
                email: string;
                phone: string;
                mobilePhone: string;
                whatsapp: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                linkedinUrl: string;
                twitterUrl: string;
                facebookUrl: string;
                department: string;
                seniority: string;
                leadSource: string;
                leadStatus: string;
                isActive: boolean;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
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
        restore: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                firstName: string;
                lastName: string;
                fullName: string;
                title: string;
                companyId: string;
                email: string;
                phone: string;
                mobilePhone: string;
                whatsapp: string;
                addressLine1: string;
                addressLine2: string;
                city: string;
                state: string;
                country: string;
                postalCode: string;
                linkedinUrl: string;
                twitterUrl: string;
                facebookUrl: string;
                department: string;
                seniority: string;
                leadSource: string;
                leadStatus: string;
                isActive: boolean;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
                createdAt: Date;
                updatedAt: Date;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                createdAt: Date;
                ipAddress: string;
                userAgent: string;
                description: string;
                createdById: string;
                action: string;
                metadata: Record<string, any>;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                entityId: string;
                changes: {
                    field: string;
                    oldValue: any;
                    newValue: any;
                }[];
                createdBy: {
                    id: string;
                    name: string;
                };
            }[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    deals: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                companyId?: string;
                contactId?: string;
                pipelineId?: string;
                stageId?: string;
                ownerId?: string;
                isActive?: boolean;
                isClosed?: boolean;
                isWon?: boolean;
                expectedCloseDateFrom?: unknown;
                expectedCloseDateTo?: unknown;
                amountMin?: number;
                amountMax?: number;
                tags?: string[];
                page?: number;
                limit?: number;
                search?: string;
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
                    tags: {
                        id: string;
                        createdAt: Date;
                        tagId: string;
                        dealId: string;
                        tag: {
                            id: string;
                            name: string;
                            color: string;
                        };
                    }[];
                    company: {
                        id: string;
                        name: string;
                    };
                    pipeline: {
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
                    primaryContact: {
                        id: string;
                        fullName: string;
                        firstName: string;
                        lastName: string;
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
                tags: {
                    id: string;
                    createdAt: Date;
                    tagId: string;
                    dealId: string;
                    tag: {
                        id: string;
                        name: string;
                        createdAt: Date;
                        description: string;
                        createdById: string;
                        color: string;
                    };
                }[];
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
                owner: {
                    id: string;
                    name: string;
                    email: string;
                };
                pipeline: {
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
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                pipelineId: string;
                stageId: string;
                description?: string;
                companyId?: string;
                primaryContactId?: string;
                amount?: string;
                currency?: string;
                probability?: number;
                expectedCloseDate?: unknown;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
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
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                name?: string;
                description?: string;
                companyId?: string;
                primaryContactId?: string;
                pipelineId?: string;
                stageId?: string;
                amount?: string;
                currency?: string;
                probability?: number;
                expectedCloseDate?: unknown;
                customFields?: Record<string, any>;
                ownerId?: string;
            };
            output: {
                id: string;
                name: string;
                description: string;
                companyId: string;
                primaryContactId: string;
                npanelTeamId: string;
                pipelineId: string;
                stageId: string;
                amount: string;
                currency: string;
                probability: number;
                expectedRevenue: string;
                expectedCloseDate: Date;
                actualCloseDate: Date;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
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
        restore: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                name: string;
                description: string;
                companyId: string;
                primaryContactId: string;
                npanelTeamId: string;
                pipelineId: string;
                stageId: string;
                amount: string;
                currency: string;
                probability: number;
                expectedRevenue: string;
                expectedCloseDate: Date;
                actualCloseDate: Date;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
                createdAt: Date;
                updatedAt: Date;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        close: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                isWon: boolean;
                lostReason?: string;
                actualCloseDate?: unknown;
            };
            output: {
                id: string;
                name: string;
                description: string;
                companyId: string;
                primaryContactId: string;
                npanelTeamId: string;
                pipelineId: string;
                stageId: string;
                amount: string;
                currency: string;
                probability: number;
                expectedRevenue: string;
                expectedCloseDate: Date;
                actualCloseDate: Date;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string;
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
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                ownerId: string;
                createdAt: Date;
                updatedAt: Date;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                createdAt: Date;
                ipAddress: string;
                userAgent: string;
                description: string;
                createdById: string;
                action: string;
                metadata: Record<string, any>;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                entityId: string;
                changes: {
                    field: string;
                    oldValue: any;
                    newValue: any;
                }[];
            }[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    activities: import("@trpc/server").TRPCBuiltRouter<{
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
                activityType?: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                isCompleted?: boolean;
                scheduledFrom?: unknown;
                scheduledTo?: unknown;
                createdById?: string;
                page?: number;
                limit?: number;
                search?: string;
            };
            output: {
                data: {
                    duration: number;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    createdById: string;
                    subject: string;
                    location: string;
                    lastSyncedAt: Date;
                    completedAt: Date;
                    scheduledAt: Date;
                    contactId: string;
                    outcome: string;
                    syncStatus: "pending" | "failed" | "synced" | "disabled";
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
                    };
                    externalId: string;
                    externalSystem: string;
                    externalData: Record<string, any>;
                    companyId: string;
                    activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                    dealId: string;
                    participants: {
                        userId?: string;
                        email?: string;
                        name?: string;
                        role?: string;
                    }[];
                    isCompleted: boolean;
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
                duration: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                createdById: string;
                subject: string;
                location: string;
                lastSyncedAt: Date;
                completedAt: Date;
                scheduledAt: Date;
                contactId: string;
                outcome: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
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
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                companyId: string;
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                dealId: string;
                participants: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[];
                isCompleted: boolean;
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
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                subject: string;
                description?: string;
                contactId?: string;
                companyId?: string;
                dealId?: string;
                duration?: number;
                location?: string;
                scheduledAt?: unknown;
                participants?: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[];
                outcome?: string;
                customFields?: Record<string, any>;
            };
            output: {
                duration: number;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                createdById: string;
                subject: string;
                location: string;
                lastSyncedAt: Date;
                completedAt: Date;
                scheduledAt: Date;
                contactId: string;
                outcome: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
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
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                companyId: string;
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                dealId: string;
                participants: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[];
                isCompleted: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                activityType?: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                subject?: string;
                description?: string;
                contactId?: string;
                companyId?: string;
                dealId?: string;
                duration?: number;
                location?: string;
                scheduledAt?: unknown;
                participants?: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[];
                outcome?: string;
                customFields?: Record<string, any>;
            };
            output: {
                id: string;
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                subject: string;
                description: string;
                contactId: string;
                companyId: string;
                dealId: string;
                duration: number;
                location: string;
                scheduledAt: Date;
                completedAt: Date;
                participants: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[];
                outcome: string;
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
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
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
    tasks: import("@trpc/server").TRPCBuiltRouter<{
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
                assignedToId?: string;
                status?: "completed" | "todo" | "in_progress" | "cancelled";
                priority?: "low" | "medium" | "high" | "urgent";
                dueDateFrom?: unknown;
                dueDateTo?: unknown;
                createdById?: string;
                page?: number;
                limit?: number;
                search?: string;
            };
            output: {
                data: {
                    id: string;
                    status: "completed" | "todo" | "in_progress" | "cancelled";
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    createdById: string;
                    title: string;
                    dueDate: Date;
                    priority: "low" | "medium" | "high" | "urgent";
                    assignedToId: string;
                    lastSyncedAt: Date;
                    completedAt: Date;
                    contactId: string;
                    syncStatus: "pending" | "failed" | "synced" | "disabled";
                    customFields: Record<string, any>;
                    externalId: string;
                    externalSystem: string;
                    externalData: Record<string, any>;
                    companyId: string;
                    dealId: string;
                    reminderAt: Date;
                    reminderSent: boolean;
                    aiSuggestions: {
                        [key: string]: any;
                        suggestedDueDate?: string;
                        suggestedPriority?: string;
                        suggestedAssignee?: string;
                        reasoning?: string;
                    };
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
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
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
                description: string;
                createdById: string;
                title: string;
                dueDate: Date;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                lastSyncedAt: Date;
                completedAt: Date;
                contactId: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                customFields: Record<string, any>;
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                companyId: string;
                dealId: string;
                reminderAt: Date;
                reminderSent: boolean;
                aiSuggestions: {
                    [key: string]: any;
                    suggestedDueDate?: string;
                    suggestedPriority?: string;
                    suggestedAssignee?: string;
                    reasoning?: string;
                };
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
                title: string;
                assignedToId: string;
                description?: string;
                status?: "completed" | "todo" | "in_progress" | "cancelled";
                priority?: "low" | "medium" | "high" | "urgent";
                contactId?: string;
                companyId?: string;
                dealId?: string;
                dueDate?: unknown;
                reminderAt?: unknown;
                customFields?: Record<string, any>;
            };
            output: {
                id: string;
                status: "completed" | "todo" | "in_progress" | "cancelled";
                createdAt: Date;
                updatedAt: Date;
                description: string;
                createdById: string;
                title: string;
                dueDate: Date;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                lastSyncedAt: Date;
                completedAt: Date;
                contactId: string;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                customFields: Record<string, any>;
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                companyId: string;
                dealId: string;
                reminderAt: Date;
                reminderSent: boolean;
                aiSuggestions: {
                    [key: string]: any;
                    suggestedDueDate?: string;
                    suggestedPriority?: string;
                    suggestedAssignee?: string;
                    reasoning?: string;
                };
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                title?: string;
                description?: string;
                status?: "completed" | "todo" | "in_progress" | "cancelled";
                priority?: "low" | "medium" | "high" | "urgent";
                contactId?: string;
                companyId?: string;
                dealId?: string;
                assignedToId?: string;
                dueDate?: unknown;
                reminderAt?: unknown;
                customFields?: Record<string, any>;
            };
            output: {
                id: string;
                title: string;
                description: string;
                status: "completed" | "todo" | "in_progress" | "cancelled";
                priority: "low" | "medium" | "high" | "urgent";
                contactId: string;
                companyId: string;
                dealId: string;
                assignedToId: string;
                dueDate: Date;
                completedAt: Date;
                reminderAt: Date;
                reminderSent: boolean;
                customFields: Record<string, any>;
                aiSuggestions: {
                    [key: string]: any;
                    suggestedDueDate?: string;
                    suggestedPriority?: string;
                    suggestedAssignee?: string;
                    reasoning?: string;
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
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
        complete: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                title: string;
                description: string;
                status: "completed" | "todo" | "in_progress" | "cancelled";
                priority: "low" | "medium" | "high" | "urgent";
                contactId: string;
                companyId: string;
                dealId: string;
                assignedToId: string;
                dueDate: Date;
                completedAt: Date;
                reminderAt: Date;
                reminderSent: boolean;
                customFields: Record<string, any>;
                aiSuggestions: {
                    [key: string]: any;
                    suggestedDueDate?: string;
                    suggestedPriority?: string;
                    suggestedAssignee?: string;
                    reasoning?: string;
                };
                externalId: string;
                externalSystem: string;
                externalData: Record<string, any>;
                syncStatus: "pending" | "failed" | "synced" | "disabled";
                lastSyncedAt: Date;
                createdById: string;
                createdAt: Date;
                updatedAt: Date;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    notes: import("@trpc/server").TRPCBuiltRouter<{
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
    tags: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                page?: number;
                limit?: number;
                search?: string;
            };
            output: {
                data: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    description: string;
                    createdById: string;
                    color: string;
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
                description: string;
                createdById: string;
                color: string;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                color?: string;
                description?: string;
            };
            output: {
                id: string;
                name: string;
                createdAt: Date;
                description: string;
                createdById: string;
                color: string;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                name?: string;
                color?: string;
                description?: string;
            };
            output: {
                id: string;
                name: string;
                color: string;
                description: string;
                createdById: string;
                createdAt: Date;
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
        assignToCompany: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                companyId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                tagId: string;
                companyId: string;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        removeFromCompany: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                companyId: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        assignToContact: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                contactId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                tagId: string;
                contactId: string;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        removeFromContact: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                contactId: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        assignToDeal: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                dealId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                tagId: string;
                dealId: string;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        removeFromDeal: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                dealId: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    pipelines: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        setupServicePipelines: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
            output: {
                created: string[];
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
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
    customFields: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                entityType?: "company" | "contact" | "deal" | "activity" | "task";
                isActive?: boolean;
            };
            output: {
                data: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string;
                    isSystem: boolean;
                    isActive: boolean;
                    createdById: string;
                    entityType: "company" | "contact" | "deal" | "activity" | "task";
                    fieldName: string;
                    fieldLabel: string;
                    fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                    isRequired: boolean;
                    displayOrder: number;
                    fieldConfig: {
                        [key: string]: any;
                        min?: number;
                        max?: number;
                        pattern?: string;
                        options?: Array<{
                            value: string;
                            label: string;
                            color?: string;
                        }>;
                        allowMultiple?: boolean;
                        defaultValue?: any;
                        placeholder?: string;
                        helpText?: string;
                    };
                    aiConfig: {
                        [key: string]: any;
                        autoEnrich?: boolean;
                        enrichmentSource?: string[];
                        validation?: string;
                        suggestions?: boolean;
                    };
                }[];
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                description?: string;
                isRequired?: boolean;
                displayOrder?: number;
                fieldConfig?: Record<string, any>;
                aiConfig?: Record<string, any>;
            };
            output: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                description: string;
                isSystem: boolean;
                isActive: boolean;
                createdById: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                isRequired: boolean;
                displayOrder: number;
                fieldConfig: {
                    [key: string]: any;
                    min?: number;
                    max?: number;
                    pattern?: string;
                    options?: Array<{
                        value: string;
                        label: string;
                        color?: string;
                    }>;
                    allowMultiple?: boolean;
                    defaultValue?: any;
                    placeholder?: string;
                    helpText?: string;
                };
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
                };
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                entityType?: "company" | "contact" | "deal" | "activity" | "task";
                fieldName?: string;
                fieldLabel?: string;
                fieldType?: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                description?: string;
                isRequired?: boolean;
                displayOrder?: number;
                fieldConfig?: Record<string, any>;
                aiConfig?: Record<string, any>;
            };
            output: {
                id: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "user" | "date" | "email" | "select" | "currency" | "phone" | "url" | "percentage" | "rating" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "file" | "relation";
                description: string;
                isRequired: boolean;
                isActive: boolean;
                isSystem: boolean;
                displayOrder: number;
                fieldConfig: {
                    [key: string]: any;
                    min?: number;
                    max?: number;
                    pattern?: string;
                    options?: Array<{
                        value: string;
                        label: string;
                        color?: string;
                    }>;
                    allowMultiple?: boolean;
                    defaultValue?: any;
                    placeholder?: string;
                    helpText?: string;
                };
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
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
    leadReview: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        counts: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                review: number;
                spam: number;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                status?: "Needs review" | "Spam";
            };
            output: {
                id: string;
                fullName: string;
                email: string;
                phone: string;
                receivedAt: Date;
                score: number;
                reasons: import("../../lib/lead-scoring").LeadSignal[];
                domainAgeDays: number;
                repeatSubmissions: number;
                company: string;
                service: string;
                budget: string;
                message: string;
                channel: string;
                canApprove: boolean;
            }[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        approve: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contactId: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        markSpam: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contactId: string;
            };
            output: {
                success: boolean;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
    dealWorkflow: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("../../context").Context;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        inbox: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                view?: "needs_reply" | "overdue" | "mine" | "open";
            };
            output: {
                counts: {
                    needsReply: number;
                    overdue: number;
                    mine: number;
                    open: number;
                };
                rows: {
                    id: string;
                    name: string;
                    contactName: string;
                    companyName: string;
                    pipelineName: string;
                    stageName: string;
                    ownerId: string;
                    ownerName: string;
                    isMine: boolean;
                    service: string;
                    budget: string;
                    amount: string;
                    currency: string;
                    receivedAt: Date;
                    needsReply: boolean;
                    replyDueAt: Date;
                    overdue: boolean;
                    waitingBusinessMinutes: number;
                    existingCustomer: boolean;
                    channel: string;
                }[];
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        detail: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                name: string;
                description: string;
                amount: string;
                currency: string;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string;
                createdAt: Date;
                service: string;
                budget: string;
                plan: string;
                message: string;
                form: string;
                attribution: {
                    channel?: string;
                    source?: string;
                    medium?: string;
                    campaign?: string;
                    term?: string;
                    landing?: string;
                    referrer?: string;
                    firstChannel?: string;
                    firstSource?: string;
                };
                pipeline: {
                    id: string;
                    name: string;
                    stages: {
                        id: string;
                        name: string;
                        color: string;
                    }[];
                };
                stageId: string;
                owner: {
                    id: string;
                    name: string;
                    email: string;
                };
                contact: {
                    id: string;
                    fullName: string;
                    email: string;
                    phone: string;
                };
                company: {
                    id: string;
                    name: string;
                };
                npanelTeam: {
                    id: string;
                    name: string;
                    slug: string;
                };
                tasks: {
                    id: string;
                    title: string;
                    status: "completed" | "todo" | "in_progress" | "cancelled";
                    priority: "low" | "medium" | "high" | "urgent";
                    dueDate: Date;
                    completedAt: Date;
                    assignedToId: string;
                    assignedToName: string;
                    kind: string;
                }[];
                notes: {
                    id: string;
                    content: string;
                    createdAt: Date;
                    authorName: string;
                }[];
                assist: {
                    summary: string;
                    nextStep: string;
                    questions: string[];
                    replyDraft: string;
                    generatedAt: string;
                };
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        npanelStatus: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                linkedTeam: {
                    id: string;
                    name: string;
                    slug: string;
                };
                suggestedTeam: any;
                subscriptions: {
                    id: any;
                    name: any;
                    domain: any;
                    status: any;
                    progressStatus: any;
                    progressPercent: any;
                    nextRenewalDate: any;
                }[];
                invoices: any[];
                quotations: any[];
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        linkTeam: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                teamId?: string;
            };
            output: {
                ok: true;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        reassign: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                ownerId: string;
            };
            output: {
                ok: true;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        markReplied: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                ok: true;
            };
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        staff: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string;
                email: string;
            }[];
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
        summarize: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: any;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        }>;
    }>>;
}>>;
export type CrmRouter = typeof crmRouter;
