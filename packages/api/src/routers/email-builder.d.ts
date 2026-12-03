export declare const emailBuilderRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("..").Context;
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
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            json: string;
            description?: string | undefined;
            thumbnailUrl?: string | undefined;
            isPublic?: boolean | undefined;
            teamId?: string | undefined;
        };
        output: {
            data: {
                json: string;
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                isPublic: boolean;
                thumbnailUrl: string | null;
                saveStatus: string;
                lastSaveError: string | null;
                isAiGenerated: boolean;
                aiStatus: string;
                aiContext: unknown;
                clientVersion: number;
                lastSavedAt: Date | null;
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
            data: {
                json: string;
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                isPublic: boolean;
                thumbnailUrl: string | null;
                saveStatus: string;
                lastSaveError: string | null;
                isAiGenerated: boolean;
                aiStatus: string;
                aiContext: unknown;
                clientVersion: number;
                lastSavedAt: Date | null;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number | undefined;
            limit?: number | undefined;
            teamId?: string | undefined;
        };
        output: {
            data: {
                id: string;
                name: string;
                description: string | null;
                thumbnailUrl: string | null;
                isPublic: boolean;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
            }[];
            nextPage: number | null;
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
            description?: string | undefined;
            json?: string | undefined;
            thumbnailUrl?: string | undefined;
            isPublic?: boolean | undefined;
        };
        output: {
            data: {
                id: string;
                name: string;
                description: string | null;
                userId: string;
                teamId: string | null;
                json: string;
                thumbnailUrl: string | null;
                isPublic: boolean;
                saveStatus: string;
                lastSaveError: string | null;
                isAiGenerated: boolean;
                aiStatus: string;
                aiContext: unknown;
                clientVersion: number;
                createdAt: Date;
                updatedAt: Date;
                lastSavedAt: Date | null;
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
    saveContent: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            json: string;
            clientVersion?: number | undefined;
        };
        output: {
            success: boolean;
            data: {
                id: string;
                name: string;
                description: string | null;
                userId: string;
                teamId: string | null;
                json: string;
                thumbnailUrl: string | null;
                isPublic: boolean;
                saveStatus: string;
                lastSaveError: string | null;
                isAiGenerated: boolean;
                aiStatus: string;
                aiContext: unknown;
                clientVersion: number;
                createdAt: Date;
                updatedAt: Date;
                lastSavedAt: Date | null;
            } | undefined;
            operationId: `${string}-${string}-${string}-${string}-${string}`;
            version: number;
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
    getOperations: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
            status?: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | undefined;
            limit?: number | undefined;
        };
        output: {
            data: {
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                completedAt: Date | null;
                qstashMessageId: string | null;
                errorMessage: string | null;
                startedAt: Date | null;
                payload: unknown;
                result: unknown;
                clientVersion: number | null;
                designId: string;
                operationType: string;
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
    createOperation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            operationType: "AUTO_SAVE" | "AI_GENERATION" | "IMAGE_UPLOAD";
            payload?: any;
            status?: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | undefined;
        };
        output: {
            data: {
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                completedAt: Date | null;
                qstashMessageId: string | null;
                errorMessage: string | null;
                startedAt: Date | null;
                payload: unknown;
                result: unknown;
                clientVersion: number | null;
                designId: string;
                operationType: string;
            } | undefined;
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
    getDesignHtml: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            success: boolean;
            data: {
                html: string;
                name: string;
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
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            data: {
                id: string;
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
    duplicate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            data: {
                json: string;
                id: string;
                description: string | null;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                isPublic: boolean;
                thumbnailUrl: string | null;
                saveStatus: string;
                lastSaveError: string | null;
                isAiGenerated: boolean;
                aiStatus: string;
                aiContext: unknown;
                clientVersion: number;
                lastSavedAt: Date | null;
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
    generateWithAi: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            audience: string;
            goal: string;
            tone: string;
            companyName?: string | undefined;
            productName?: string | undefined;
            emailType?: string | undefined;
            imageCount?: number | undefined;
            brandColors?: string[] | undefined;
            instructions?: string | undefined;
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
    getAiStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            data: {
                isAiGenerated: boolean;
                aiStatus: string;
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
}>>;
