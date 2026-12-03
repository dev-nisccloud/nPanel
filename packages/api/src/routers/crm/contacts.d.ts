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
