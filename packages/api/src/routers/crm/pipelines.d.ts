export declare const pipelinesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Creates any missing Nisc service pipelines with their stages. Safe to run again. */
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
