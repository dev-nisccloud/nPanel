export declare const dealsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
