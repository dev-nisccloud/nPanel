export declare const zeepoAiImageEditsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    listEditHistory: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            generationId: string;
        };
        output: {
            history: {
                id: string;
                createdAt: Date;
                metadata: unknown;
                userId: string;
                sessionId: string;
                prompt: string | null;
                provider: string | null;
                operationType: string;
                modelId: string | null;
                imageUrl: string;
                tokensDebited: string | null;
                providerCostUsdMicros: number | null;
                generationId: string;
                parentId: string | null;
                label: string | null;
                providerRequestId: string | null;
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
    saveEditedImage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            parentId?: string | undefined;
            operationType?: "style" | "instruction" | "original" | "erase" | "background_swap" | "upscale" | "text_edit" | "variation" | undefined;
            label?: string | undefined;
            prompt?: string | undefined;
            metadata?: Record<PropertyKey, unknown> | undefined;
        };
        output: {
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
            };
            imageUrl: string;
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
    instruct: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            prompt: string;
            parentId?: string | undefined;
            maskDataUrl?: string | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    styleTransfer: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            style: "anime" | "cinematic" | "watercolor" | "oil_painting" | "pixel_art" | "neon" | "pencil_sketch" | "vintage";
            parentId?: string | undefined;
            customPrompt?: string | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    eraseObject: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            maskDataUrl: string;
            parentId?: string | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    swapBackground: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            bgPrompt: string;
            parentId?: string | undefined;
            bgPreset?: "studio_white" | "gradient_blue" | "outdoor_park" | "office_desk" | "abstract_dark" | "sunset_beach" | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    upscaleImage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            parentId?: string | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    editText: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            prompt: string;
            parentId?: string | undefined;
        };
        output: {
            imageUrl: string;
            record: {
                createdAt: string;
                sessionId: string;
                generationId: string;
                parentId?: string | null;
                userId: string;
                imageUrl: string;
                operationType: string;
                label?: string;
                prompt?: string;
                provider?: string;
                modelId?: string;
                providerRequestId?: string | null;
                metadata?: Record<string, unknown>;
                id: `${string}-${string}-${string}-${string}-${string}`;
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
    generateVariations: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            generationId: string;
            imageUrl: string;
            parentId?: string | undefined;
            prompt?: string | undefined;
            count?: number | undefined;
        };
        output: {
            variations: {
                imageUrl: string;
                record: {
                    createdAt: string;
                    sessionId: string;
                    generationId: string;
                    parentId?: string | null;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
                    provider?: string;
                    modelId?: string;
                    providerRequestId?: string | null;
                    metadata?: Record<string, unknown>;
                    id: `${string}-${string}-${string}-${string}-${string}`;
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
}>>;
