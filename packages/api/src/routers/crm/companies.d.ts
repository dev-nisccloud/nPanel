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
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                phone: string | null;
                city: string | null;
                linkedinUrl: string | null;
                isActive: boolean;
                createdById: string;
                industry: string | null;
                website: string | null;
                size: string | null;
                addressLine1: string | null;
                addressLine2: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                ownerId: string;
                createdBy: {
                    id: any;
                    name: any;
                } | {
                    id: any;
                    name: any;
                }[];
                contacts: {
                    id: any;
                    fullName: any;
                    email: any;
                }[];
                owner: {
                    id: any;
                    name: any;
                    email: any;
                } | {
                    id: any;
                    name: any;
                    email: any;
                }[];
                deals: {
                    id: any;
                    name: any;
                    amount: any;
                }[];
                tags: {
                    [x: string]: any;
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
            description: string | null;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            email: string | null;
            phone: string | null;
            city: string | null;
            linkedinUrl: string | null;
            isActive: boolean;
            createdById: string;
            industry: string | null;
            website: string | null;
            size: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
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
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
            ownerId: string;
            notes: {
                [x: string]: any;
            }[];
            createdBy: {
                id: any;
                name: any;
            } | {
                id: any;
                name: any;
            }[];
            contacts: {
                [x: string]: any;
            }[];
            owner: {
                id: any;
                name: any;
                email: any;
                role: any;
            } | {
                id: any;
                name: any;
                email: any;
                role: any;
            }[];
            deals: {
                [x: string]: any;
            }[];
            activities: {
                [x: string]: any;
            }[];
            tasks: {
                [x: string]: any;
            }[];
            tags: {
                [x: string]: any;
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
            description: string | null;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            email: string | null;
            phone: string | null;
            city: string | null;
            linkedinUrl: string | null;
            isActive: boolean;
            createdById: string;
            industry: string | null;
            website: string | null;
            size: string | null;
            addressLine1: string | null;
            addressLine2: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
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
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
            lastSyncedAt: Date | null;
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
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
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
            syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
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
                metadata: Record<string, any> | null;
                action: string;
                createdById: string;
                ipAddress: string | null;
                userAgent: string | null;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                entityId: string;
                changes: {
                    field: string;
                    oldValue: any;
                    newValue: any;
                }[] | null;
                createdBy: {
                    id: any;
                    name: any;
                    email: any;
                } | {
                    id: any;
                    name: any;
                    email: any;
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
