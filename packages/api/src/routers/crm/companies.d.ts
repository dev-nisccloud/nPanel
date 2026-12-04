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
    /**
     * List companies with filters, search, and pagination
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            industry?: string | undefined;
            size?: string | undefined;
            ownerId?: string | undefined;
            isActive?: boolean | undefined;
            tags?: string[] | undefined;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
        };
        output: {
            data: {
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
                        description: string | null;
                        createdAt: Date;
                        createdById: string;
                        color: string | null;
                    };
                }[];
                contacts: {
                    id: string;
                    email: string | null;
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
                    amount: string | null;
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
            tags: {
                id: string;
                createdAt: Date;
                tagId: string;
                companyId: string;
                tag: {
                    id: string;
                    name: string;
                    description: string | null;
                    createdAt: Date;
                    createdById: string;
                    color: string | null;
                };
            }[];
            contacts: {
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
                tags: {
                    id: string;
                    createdAt: Date;
                    tagId: string;
                    contactId: string;
                    tag: {
                        id: string;
                        name: string;
                        description: string | null;
                        createdAt: Date;
                        createdById: string;
                        color: string | null;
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
                pipeline: {
                    id: string;
                    name: string;
                    description: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    isActive: boolean;
                    createdById: string;
                    isDefault: boolean;
                    settings: import("@npanel/db/schema").CrmPipelineSettings;
                    displayOrder: number;
                };
                primaryContact: {
                    id: string;
                    fullName: string;
                } | null;
                stage: {
                    id: string;
                    name: string;
                    description: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    isActive: boolean;
                    color: string | null;
                    displayOrder: number;
                    aiConfig: {
                        [key: string]: any;
                        autoActions?: string[];
                        requiredFields?: string[];
                        suggestions?: string[];
                    } | null;
                    pipelineId: string;
                    probability: number;
                };
            }[];
            activities: {
                duration: number | null;
                id: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                subject: string;
                location: string | null;
                lastSyncedAt: Date | null;
                completedAt: Date | null;
                scheduledAt: Date | null;
                contactId: string | null;
                syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
                outcome: string | null;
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
                companyId: string | null;
                activityType: "custom" | "email" | "note" | "task" | "call" | "meeting" | "linkedin_message" | "whatsapp" | "sms";
                dealId: string | null;
                participants: {
                    userId?: string;
                    email?: string;
                    name?: string;
                    role?: string;
                }[] | null;
                isCompleted: boolean;
                createdBy: {
                    id: string;
                    name: string;
                };
            }[];
            tasks: {
                id: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                status: "completed" | "todo" | "in_progress" | "cancelled";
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
    /**
     * Create new company
     */
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            website?: string | null | undefined;
            industry?: string | null | undefined;
            size?: string | null | undefined;
            description?: string | null | undefined;
            email?: string | null | undefined;
            phone?: string | null | undefined;
            addressLine1?: string | null | undefined;
            addressLine2?: string | null | undefined;
            city?: string | null | undefined;
            state?: string | null | undefined;
            country?: string | null | undefined;
            postalCode?: string | null | undefined;
            linkedinUrl?: string | null | undefined;
            twitterUrl?: string | null | undefined;
            facebookUrl?: string | null | undefined;
            annualRevenue?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
            ownerId?: string | undefined;
        };
        output: {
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
    /**
     * Update company
     */
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            name?: string | undefined;
            website?: string | null | undefined;
            industry?: string | null | undefined;
            size?: string | null | undefined;
            description?: string | null | undefined;
            email?: string | null | undefined;
            phone?: string | null | undefined;
            addressLine1?: string | null | undefined;
            addressLine2?: string | null | undefined;
            city?: string | null | undefined;
            state?: string | null | undefined;
            country?: string | null | undefined;
            postalCode?: string | null | undefined;
            linkedinUrl?: string | null | undefined;
            twitterUrl?: string | null | undefined;
            facebookUrl?: string | null | undefined;
            annualRevenue?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
            ownerId?: string | undefined;
        };
        output: {
            id: string;
            name: string;
            website: string | null;
            industry: string | null;
            size: string | null;
            description: string | null;
            email: string | null;
            phone: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
            linkedinUrl: string | null;
            twitterUrl: string | null;
            facebookUrl: string | null;
            annualRevenue: string | null;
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
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
            lastSyncedAt: Date | null;
            createdById: string;
            ownerId: string;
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
            website: string | null;
            industry: string | null;
            size: string | null;
            description: string | null;
            email: string | null;
            phone: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
            linkedinUrl: string | null;
            twitterUrl: string | null;
            facebookUrl: string | null;
            annualRevenue: string | null;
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
            } | null;
            externalId: string | null;
            externalSystem: string | null;
            externalData: Record<string, any> | null;
            syncStatus: "pending" | "failed" | "synced" | "disabled" | null;
            lastSyncedAt: Date | null;
            createdById: string;
            ownerId: string;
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
    /**
     * Get company activity timeline
     */
    getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
            page?: number | undefined;
            limit?: number | undefined;
        };
        output: {
            data: {
                id: string;
                description: string | null;
                createdAt: Date;
                ipAddress: string | null;
                userAgent: string | null;
                createdById: string;
                action: string;
                metadata: Record<string, any> | null;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                entityId: string;
                changes: {
                    field: string;
                    oldValue: any;
                    newValue: any;
                }[] | null;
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
    /**
     * Get industries for filtering
     */
    getIndustries: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: (string | null)[];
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
    /**
     * Get company sizes for filtering
     */
    getSizes: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: (string | null)[];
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
