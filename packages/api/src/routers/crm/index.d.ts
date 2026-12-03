/**
 * CRM Main Router
 *
 * Aggregates all CRM sub-routers with proper security and access control
 */
export declare const crmRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    companies: import("@trpc/server").TRPCBuiltRouter<{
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
    contacts: import("@trpc/server").TRPCBuiltRouter<{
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
                    title: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    fullName: string;
                    email: string | null;
                    phone: string | null;
                    city: string | null;
                    linkedinUrl: string | null;
                    isActive: boolean;
                    createdById: string;
                    firstName: string;
                    lastName: string;
                    whatsapp: string | null;
                    addressLine1: string | null;
                    addressLine2: string | null;
                    state: string | null;
                    country: string | null;
                    postalCode: string | null;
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
                    syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                    lastSyncedAt: Date | null;
                    ownerId: string;
                    companyId: string | null;
                    mobilePhone: string | null;
                    department: string | null;
                    seniority: string | null;
                    leadSource: string | null;
                    leadStatus: string | null;
                    company: {
                        id: any;
                        name: any;
                    } | {
                        id: any;
                        name: any;
                    }[] | null;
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
        get: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                title: string | null;
                createdAt: Date;
                updatedAt: Date;
                fullName: string;
                email: string | null;
                phone: string | null;
                city: string | null;
                linkedinUrl: string | null;
                isActive: boolean;
                createdById: string;
                firstName: string;
                lastName: string;
                whatsapp: string | null;
                addressLine1: string | null;
                addressLine2: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                ownerId: string;
                companyId: string | null;
                mobilePhone: string | null;
                department: string | null;
                seniority: string | null;
                leadSource: string | null;
                leadStatus: string | null;
                company: {
                    [x: string]: any;
                } | {
                    [x: string]: any;
                }[] | null;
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
                title: string | null;
                createdAt: Date;
                updatedAt: Date;
                fullName: string;
                email: string | null;
                phone: string | null;
                city: string | null;
                linkedinUrl: string | null;
                isActive: boolean;
                createdById: string;
                firstName: string;
                lastName: string;
                whatsapp: string | null;
                addressLine1: string | null;
                addressLine2: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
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
                title: string | null;
                createdAt: Date;
                updatedAt: Date;
                fullName: string;
                email: string | null;
                phone: string | null;
                city: string | null;
                linkedinUrl: string | null;
                isActive: boolean;
                createdById: string;
                firstName: string;
                lastName: string;
                whatsapp: string | null;
                addressLine1: string | null;
                addressLine2: string | null;
                state: string | null;
                country: string | null;
                postalCode: string | null;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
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
        getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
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
                } | {
                    id: any;
                    name: any;
                }[];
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
    deals: import("@trpc/server").TRPCBuiltRouter<{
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
                contactId?: string | undefined;
                pipelineId?: string | undefined;
                stageId?: string | undefined;
                ownerId?: string | undefined;
                isActive?: boolean | undefined;
                isClosed?: boolean | undefined;
                isWon?: boolean | undefined;
                expectedCloseDateFrom?: unknown;
                expectedCloseDateTo?: unknown;
                amountMin?: number | undefined;
                amountMax?: number | undefined;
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
                    amount: string | null;
                    currency: string;
                    isActive: boolean;
                    createdById: string;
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
                    syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                    lastSyncedAt: Date | null;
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
                    company: {
                        id: any;
                        name: any;
                    } | {
                        id: any;
                        name: any;
                    }[] | null;
                    tags: {
                        [x: string]: any;
                    }[];
                    pipeline: {
                        [x: string]: any;
                    } | {
                        [x: string]: any;
                    }[];
                    primaryContact: {
                        id: any;
                        fullName: any;
                        firstName: any;
                        lastName: any;
                    } | {
                        id: any;
                        fullName: any;
                        firstName: any;
                        lastName: any;
                    }[] | null;
                    stage: {
                        [x: string]: any;
                    } | {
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
                amount: string | null;
                currency: string;
                isActive: boolean;
                createdById: string;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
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
                company: {
                    [x: string]: any;
                } | {
                    [x: string]: any;
                }[] | null;
                owner: {
                    id: any;
                    name: any;
                    email: any;
                } | {
                    id: any;
                    name: any;
                    email: any;
                }[];
                tags: {
                    [x: string]: any;
                }[];
                pipeline: {
                    [x: string]: any;
                } | {
                    [x: string]: any;
                }[];
                primaryContact: {
                    [x: string]: any;
                } | {
                    [x: string]: any;
                }[] | null;
                stage: {
                    [x: string]: any;
                } | {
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
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                pipelineId: string;
                stageId: string;
                description?: string | null | undefined;
                companyId?: string | null | undefined;
                primaryContactId?: string | null | undefined;
                amount?: string | null | undefined;
                currency?: string | undefined;
                probability?: number | null | undefined;
                expectedCloseDate?: unknown;
                customFields?: Record<string, any> | undefined;
                ownerId?: string | undefined;
            };
            output: {
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                amount: string | null;
                currency: string;
                isActive: boolean;
                createdById: string;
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
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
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
                name?: string | undefined;
                description?: string | null | undefined;
                companyId?: string | null | undefined;
                primaryContactId?: string | null | undefined;
                pipelineId?: string | undefined;
                stageId?: string | undefined;
                amount?: string | null | undefined;
                currency?: string | undefined;
                probability?: number | null | undefined;
                expectedCloseDate?: unknown;
                customFields?: Record<string, any> | undefined;
                ownerId?: string | undefined;
            };
            output: {
                id: string;
                name: string;
                description: string | null;
                companyId: string | null;
                primaryContactId: string | null;
                npanelTeamId: string | null;
                pipelineId: string;
                stageId: string;
                amount: string | null;
                currency: string;
                probability: number | null;
                expectedRevenue: string | null;
                expectedCloseDate: Date | null;
                actualCloseDate: Date | null;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string | null;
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
                name: string;
                description: string | null;
                companyId: string | null;
                primaryContactId: string | null;
                npanelTeamId: string | null;
                pipelineId: string;
                stageId: string;
                amount: string | null;
                currency: string;
                probability: number | null;
                expectedRevenue: string | null;
                expectedCloseDate: Date | null;
                actualCloseDate: Date | null;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string | null;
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
        close: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                isWon: boolean;
                lostReason?: string | undefined;
                actualCloseDate?: unknown;
            };
            output: {
                id: string;
                name: string;
                description: string | null;
                companyId: string | null;
                primaryContactId: string | null;
                npanelTeamId: string | null;
                pipelineId: string;
                stageId: string;
                amount: string | null;
                currency: string;
                probability: number | null;
                expectedRevenue: string | null;
                expectedCloseDate: Date | null;
                actualCloseDate: Date | null;
                isActive: boolean;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string | null;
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
        getActivityTimeline: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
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
    activities: import("@trpc/server").TRPCBuiltRouter<{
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
    tasks: import("@trpc/server").TRPCBuiltRouter<{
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
                status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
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
                    title: string;
                    description: string | null;
                    status: "todo" | "in_progress" | "completed" | "cancelled";
                    createdAt: Date;
                    updatedAt: Date;
                    createdById: string;
                    completedAt: Date | null;
                    contactId: string | null;
                    customFields: Record<string, any>;
                    externalId: string | null;
                    externalSystem: string | null;
                    externalData: Record<string, any> | null;
                    syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                    lastSyncedAt: Date | null;
                    companyId: string | null;
                    dealId: string | null;
                    priority: "low" | "medium" | "high" | "urgent";
                    assignedToId: string;
                    dueDate: Date | null;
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
                        id: any;
                        name: any;
                    } | {
                        id: any;
                        name: any;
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
                title: string;
                description: string | null;
                status: "todo" | "in_progress" | "completed" | "cancelled";
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                completedAt: Date | null;
                contactId: string | null;
                customFields: Record<string, any>;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                companyId: string | null;
                dealId: string | null;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                dueDate: Date | null;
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
                title: string;
                assignedToId: string;
                description?: string | null | undefined;
                status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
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
                title: string;
                description: string | null;
                status: "todo" | "in_progress" | "completed" | "cancelled";
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
                completedAt: Date | null;
                contactId: string | null;
                customFields: Record<string, any>;
                externalId: string | null;
                externalSystem: string | null;
                externalData: Record<string, any> | null;
                syncStatus: "synced" | "pending" | "failed" | "disabled" | null;
                lastSyncedAt: Date | null;
                companyId: string | null;
                dealId: string | null;
                priority: "low" | "medium" | "high" | "urgent";
                assignedToId: string;
                dueDate: Date | null;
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
                status?: "todo" | "in_progress" | "completed" | "cancelled" | undefined;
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
                status: "todo" | "in_progress" | "completed" | "cancelled";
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
        complete: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                title: string;
                description: string | null;
                status: "todo" | "in_progress" | "completed" | "cancelled";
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
    }>>;
    notes: import("@trpc/server").TRPCBuiltRouter<{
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
                    content: string;
                    isPinned: boolean;
                    createdBy: {
                        id: any;
                        name: any;
                    } | {
                        id: any;
                        name: any;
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
                createdAt: Date;
                updatedAt: Date;
                createdById: string;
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
                content: string;
                isPinned: boolean;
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
                content: string;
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
    tags: import("@trpc/server").TRPCBuiltRouter<{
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
                    createdById: string;
                    color: string | null;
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
                description: string | null;
                name: string;
                createdAt: Date;
                createdById: string;
                color: string | null;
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
                name: string;
                color?: string | null | undefined;
                description?: string | null | undefined;
            };
            output: {
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                createdById: string;
                color: string | null;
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
                name?: string | undefined;
                color?: string | null | undefined;
                description?: string | null | undefined;
            };
            output: {
                id: string;
                name: string;
                color: string | null;
                description: string | null;
                createdById: string;
                createdAt: Date;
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
        assignToCompany: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                companyId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                companyId: string;
                tagId: string;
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
        removeFromCompany: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                companyId: string;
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
        assignToContact: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                contactId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                contactId: string;
                tagId: string;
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
        removeFromContact: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                contactId: string;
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
        assignToDeal: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                dealId: string;
            };
            output: {
                id: string;
                createdAt: Date;
                dealId: string;
                tagId: string;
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
        removeFromDeal: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                tagId: string;
                dealId: string;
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
    pipelines: import("@trpc/server").TRPCBuiltRouter<{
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
        setupServicePipelines: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
            output: {
                created: string[];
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
        updateSettings: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                ownerIds: string[];
                replyWithinMinutes: number;
            };
            output: {
                id: string;
                name: string;
                description: string | null;
                isDefault: boolean;
                isActive: boolean;
                displayOrder: number;
                settings: import("@npanel/db/schema").CrmPipelineSettings;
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                page?: number | undefined;
                limit?: number | undefined;
            };
            output: {
                data: {
                    id: string;
                    description: string | null;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    isActive: boolean;
                    createdById: string;
                    displayOrder: number;
                    isDefault: boolean;
                    settings: import("@npanel/db/schema").CrmPipelineSettings;
                    stages: {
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
                isActive: boolean;
                createdById: string;
                displayOrder: number;
                isDefault: boolean;
                settings: import("@npanel/db/schema").CrmPipelineSettings;
                deals: {
                    [x: string]: any;
                }[];
                stages: {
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
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
                description?: string | null | undefined;
                isDefault?: boolean | undefined;
                displayOrder?: number | undefined;
            };
            output: {
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                createdById: string;
                displayOrder: number;
                isDefault: boolean;
                settings: import("@npanel/db/schema").CrmPipelineSettings;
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
                name?: string | undefined;
                description?: string | null | undefined;
                isDefault?: boolean | undefined;
                displayOrder?: number | undefined;
            };
            output: {
                id: string;
                name: string;
                description: string | null;
                isDefault: boolean;
                isActive: boolean;
                displayOrder: number;
                settings: import("@npanel/db/schema").CrmPipelineSettings;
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
        createStage: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                pipelineId: string;
                name: string;
                description?: string | null | undefined;
                probability?: number | undefined;
                displayOrder?: number | undefined;
                color?: string | null | undefined;
                aiConfig?: Record<string, any> | undefined;
            };
            output: {
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                displayOrder: number;
                aiConfig: {
                    [key: string]: any;
                    autoActions?: string[];
                    requiredFields?: string[];
                    suggestions?: string[];
                } | null;
                pipelineId: string;
                probability: number;
                color: string | null;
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
        updateStage: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                pipelineId?: string | undefined;
                name?: string | undefined;
                description?: string | null | undefined;
                probability?: number | undefined;
                displayOrder?: number | undefined;
                color?: string | null | undefined;
                aiConfig?: Record<string, any> | undefined;
            };
            output: {
                id: string;
                pipelineId: string;
                name: string;
                description: string | null;
                probability: number;
                displayOrder: number;
                color: string | null;
                isActive: boolean;
                aiConfig: {
                    [key: string]: any;
                    autoActions?: string[];
                    requiredFields?: string[];
                    suggestions?: string[];
                } | null;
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
        deleteStage: import("@trpc/server").TRPCMutationProcedure<{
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
    customFields: import("@trpc/server").TRPCBuiltRouter<{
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
                entityType?: "company" | "contact" | "deal" | "activity" | "task" | undefined;
                isActive?: boolean | undefined;
            };
            output: {
                data: {
                    id: string;
                    description: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    isActive: boolean;
                    createdById: string;
                    entityType: "company" | "contact" | "deal" | "activity" | "task";
                    fieldName: string;
                    fieldLabel: string;
                    fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
                    isRequired: boolean;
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
                    } | null;
                    aiConfig: {
                        [key: string]: any;
                        autoEnrich?: boolean;
                        enrichmentSource?: string[];
                        validation?: string;
                        suggestions?: boolean;
                    } | null;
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
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
                description?: string | null | undefined;
                isRequired?: boolean | undefined;
                displayOrder?: number | undefined;
                fieldConfig?: Record<string, any> | undefined;
                aiConfig?: Record<string, any> | undefined;
            };
            output: {
                id: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                createdById: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
                isRequired: boolean;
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
                } | null;
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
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
        update: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                entityType?: "company" | "contact" | "deal" | "activity" | "task" | undefined;
                fieldName?: string | undefined;
                fieldLabel?: string | undefined;
                fieldType?: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation" | undefined;
                description?: string | null | undefined;
                isRequired?: boolean | undefined;
                displayOrder?: number | undefined;
                fieldConfig?: Record<string, any> | undefined;
                aiConfig?: Record<string, any> | undefined;
            };
            output: {
                id: string;
                entityType: "company" | "contact" | "deal" | "activity" | "task";
                fieldName: string;
                fieldLabel: string;
                fieldType: "number" | "boolean" | "url" | "date" | "email" | "phone" | "currency" | "user" | "select" | "text" | "textarea" | "decimal" | "datetime" | "multiselect" | "percentage" | "rating" | "file" | "relation";
                description: string | null;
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
                } | null;
                aiConfig: {
                    [key: string]: any;
                    autoEnrich?: boolean;
                    enrichmentSource?: string[];
                    validation?: string;
                    suggestions?: boolean;
                } | null;
                createdById: string;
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
    }>>;
    leadReview: import("@trpc/server").TRPCBuiltRouter<{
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
        counts: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                review: number;
                spam: number;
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                status?: "Needs review" | "Spam" | undefined;
            };
            output: {
                id: string;
                fullName: string;
                email: string | null;
                phone: string | null;
                receivedAt: Date;
                score: number;
                reasons: import("../../lib/lead-scoring").LeadSignal[];
                domainAgeDays: number | null;
                repeatSubmissions: number;
                company: string | null;
                service: string | null;
                budget: string | null;
                message: string | null;
                channel: string | null;
                canApprove: boolean;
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
        approve: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contactId: string;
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
        markSpam: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                contactId: string;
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
    dealWorkflow: import("@trpc/server").TRPCBuiltRouter<{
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
        inbox: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                view?: "open" | "needs_reply" | "overdue" | "mine" | undefined;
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
                    contactName: string | null;
                    companyName: string | null;
                    pipelineName: string;
                    stageName: string;
                    ownerId: string;
                    ownerName: string | null;
                    isMine: boolean;
                    service: string | null;
                    budget: string | null;
                    amount: string | null;
                    currency: string;
                    receivedAt: Date;
                    needsReply: boolean;
                    replyDueAt: Date | null;
                    overdue: boolean;
                    waitingBusinessMinutes: number | null;
                    existingCustomer: boolean;
                    channel: string | null;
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
        detail: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                name: string;
                description: string | null;
                amount: string | null;
                currency: string;
                isClosed: boolean;
                isWon: boolean;
                lostReason: string | null;
                createdAt: Date;
                service: string | null;
                budget: string | null;
                plan: string | null;
                message: string | null;
                form: string | null;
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
                } | null;
                pipeline: {
                    id: any;
                    name: any;
                    stages: any;
                };
                stageId: string;
                owner: {
                    id: any;
                    name: any;
                    email: any;
                } | {
                    id: any;
                    name: any;
                    email: any;
                }[];
                contact: {
                    id: any;
                    fullName: any;
                    email: any;
                    phone: any;
                } | null;
                company: {
                    id: any;
                    name: any;
                } | null;
                npanelTeam: {
                    id: any;
                    slug: any;
                    name: any;
                } | {
                    id: any;
                    slug: any;
                    name: any;
                }[] | null;
                tasks: {
                    id: string;
                    title: string;
                    status: "todo" | "in_progress" | "completed" | "cancelled";
                    priority: "low" | "medium" | "high" | "urgent";
                    dueDate: Date | null;
                    completedAt: Date | null;
                    assignedToId: string;
                    assignedToName: string | null;
                    kind: string | null;
                }[];
                notes: {
                    id: string;
                    content: string;
                    createdAt: Date;
                    authorName: string | null;
                }[];
                assist: {
                    summary: string;
                    nextStep: string;
                    questions: string[];
                    replyDraft: string;
                    generatedAt: string;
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
        npanelStatus: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                linkedTeam: {
                    id: any;
                    slug: any;
                    name: any;
                } | {
                    id: any;
                    slug: any;
                    name: any;
                }[] | null;
                suggestedTeam: {
                    id: string;
                    name: string;
                } | null;
                subscriptions: {
                    id: string;
                    name: string;
                    domain: string | null;
                    status: string;
                    progressStatus: string | null;
                    progressPercent: number | null;
                    nextRenewalDate: Date | null;
                }[];
                invoices: never[] | {
                    id: string;
                    invoiceNumber: string | null;
                    status: string;
                    amount: string | null;
                    amountPaid: string | null;
                    amountRemaining: string | null;
                    currency: string;
                    dueDate: Date | null;
                    paidAt: Date | null;
                }[];
                quotations: never[] | {
                    id: string;
                    quotationNumber: string | null;
                    status: string;
                    amount: string | null;
                    currency: string;
                    createdAt: Date;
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
        linkTeam: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                teamId: string | null;
            };
            output: {
                ok: true;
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
        reassign: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                ownerId: string;
            };
            output: {
                ok: true;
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
        markReplied: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                ok: true;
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
        staff: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                name: string;
                email: string;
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
        summarize: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                generatedAt: string;
                summary: string;
                nextStep: string;
                questions: string[];
                replyDraft: string;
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
}>>;
export type CrmRouter = typeof crmRouter;
