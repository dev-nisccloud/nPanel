/**
 * CRM Companies Router
 *
 * Handles all company-related operations with:
 * - Agency-only access
 * - Full CRUD operations
 * - Activity logging
 * - Proper error handling
 * - Input validation
 */
export declare const companiesRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../context").Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    /**
     * List companies with filters, search, and pagination
     */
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
    /**
     * Get single company by ID with full details
     */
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
    /**
     * Create new company
     */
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
    /**
     * Update company
     */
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
    /**
     * Delete company (soft delete)
     */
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
    /**
     * Restore deleted company
     */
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
    /**
     * Get company activity timeline
     */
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
    /**
     * Get industries for filtering
     */
    getIndustries: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: string[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
    /**
     * Get company sizes for filtering
     */
    getSizes: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: string[];
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    }>;
}>>;
