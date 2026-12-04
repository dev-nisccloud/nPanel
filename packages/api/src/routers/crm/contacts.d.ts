export declare const contactsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            companyId?: string | undefined;
            withoutCompany?: boolean | undefined;
            ownerId?: string | undefined;
            leadStatus?: string | undefined;
            leadSource?: string | undefined;
            isActive?: boolean | undefined;
            tags?: string[] | undefined;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
        };
        output: {
            data: {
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
                tags: {
                    id: string;
                    createdAt: Date;
                    tagId: string;
                    contactId: string;
                    tag: {
                        id: string;
                        name: string;
                        color: string | null;
                    };
                }[];
                company: {
                    id: string;
                    name: string;
                } | null;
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
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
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
            tags: {
                id: string;
                createdAt: Date;
                tagId: string;
                contactId: string;
                tag: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    description: string | null;
                    createdById: string;
                    color: string | null;
                };
            }[];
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
                pipeline: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    description: string | null;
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
                    description: string | null;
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
            firstName: string;
            lastName: string;
            title?: string | null | undefined;
            companyId?: string | null | undefined;
            email?: string | null | undefined;
            phone?: string | null | undefined;
            mobilePhone?: string | null | undefined;
            whatsapp?: string | null | undefined;
            addressLine1?: string | null | undefined;
            addressLine2?: string | null | undefined;
            city?: string | null | undefined;
            state?: string | null | undefined;
            country?: string | null | undefined;
            postalCode?: string | null | undefined;
            linkedinUrl?: string | null | undefined;
            twitterUrl?: string | null | undefined;
            facebookUrl?: string | null | undefined;
            department?: string | null | undefined;
            seniority?: string | null | undefined;
            leadSource?: string | null | undefined;
            leadStatus?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
            ownerId?: string | undefined;
        };
        output: {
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
        } | {
            reused: boolean;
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            firstName?: string | undefined;
            lastName?: string | undefined;
            title?: string | null | undefined;
            companyId?: string | null | undefined;
            email?: string | null | undefined;
            phone?: string | null | undefined;
            mobilePhone?: string | null | undefined;
            whatsapp?: string | null | undefined;
            addressLine1?: string | null | undefined;
            addressLine2?: string | null | undefined;
            city?: string | null | undefined;
            state?: string | null | undefined;
            country?: string | null | undefined;
            postalCode?: string | null | undefined;
            linkedinUrl?: string | null | undefined;
            twitterUrl?: string | null | undefined;
            facebookUrl?: string | null | undefined;
            department?: string | null | undefined;
            seniority?: string | null | undefined;
            leadSource?: string | null | undefined;
            leadStatus?: string | null | undefined;
            customFields?: Record<string, any> | undefined;
            ownerId?: string | undefined;
        };
        output: {
            id: string;
            firstName: string;
            lastName: string;
            fullName: string;
            title: string | null;
            companyId: string | null;
            email: string | null;
            phone: string | null;
            mobilePhone: string | null;
            whatsapp: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
            linkedinUrl: string | null;
            twitterUrl: string | null;
            facebookUrl: string | null;
            department: string | null;
            seniority: string | null;
            leadSource: string | null;
            leadStatus: string | null;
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
    restore: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            firstName: string;
            lastName: string;
            fullName: string;
            title: string | null;
            companyId: string | null;
            email: string | null;
            phone: string | null;
            mobilePhone: string | null;
            whatsapp: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
            linkedinUrl: string | null;
            twitterUrl: string | null;
            facebookUrl: string | null;
            department: string | null;
            seniority: string | null;
            leadSource: string | null;
            leadStatus: string | null;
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
    getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            createdAt: Date;
            ipAddress: string | null;
            userAgent: string | null;
            description: string | null;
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
            };
        }[];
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
