export declare const zeepoAgentRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    sessions: import("@trpc/server").TRPCBuiltRouter<{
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
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                title?: string | undefined;
                teamId?: string | undefined;
            };
            output: {
                data: {
                    id: string;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    teamId: string | null;
                    title: string | null;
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
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                page?: number | undefined;
                limit?: number | undefined;
                teamId?: string | undefined;
            };
            output: {
                data: {
                    id: string;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    teamId: string | null;
                    title: string | null;
                }[];
                total: number;
                page: number;
                limit: number;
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
                    id: string;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    teamId: string | null;
                    title: string | null;
                    messages: {
                        id: string;
                        role: string;
                        createdAt: Date;
                        metadata: unknown;
                        content: string | null;
                        toolCalls: unknown;
                        toolCallId: string | null;
                        sessionId: string;
                    }[];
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
        updateTitle: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                title: string;
            };
            output: {
                success: true;
                title: string;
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
                success: true;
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
    chat: import("@trpc/server").TRPCBuiltRouter<{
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
        sendMessage: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                sessionId: string;
                content: string;
                skillId?: string | undefined;
                attachments?: {
                    url: string;
                    name: string;
                    mimeType: string;
                    storageKey?: string | undefined;
                }[] | undefined;
            };
            output: {
                data: {
                    id: string;
                    status: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    teamId: string | null;
                    title: string | null;
                    messages: {
                        id: string;
                        role: string;
                        createdAt: Date;
                        metadata: unknown;
                        content: string | null;
                        toolCalls: unknown;
                        toolCallId: string | null;
                        sessionId: string;
                    }[];
                } | undefined;
                lastAssistantPreview: string;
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
        generateTitle: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                sessionId: string;
            };
            output: {
                title: string;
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
        editImage: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                sessionId: string;
                imageUrl: string;
                prompt: string;
                generationId?: string | undefined;
                parentId?: string | undefined;
                maskDataUrl?: string | undefined;
                outputFormat?: "png" | "webp" | undefined;
                resolution?: "1 MP" | "2 MP" | undefined;
            };
            output: {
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
    }>>;
    generate: import("@trpc/server").TRPCBuiltRouter<{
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
        getGeneration: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                generationId: string;
            };
            output: {
                data: any;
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
        listBySession: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                sessionId: string;
            };
            output: {
                data: any[];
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
    skills: import("@trpc/server").TRPCBuiltRouter<{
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
            input: void;
            output: {
                data: {
                    id: string;
                    category: string;
                    title: string;
                    description: string;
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
    imageEdits: import("@trpc/server").TRPCBuiltRouter<{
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
                    userId: string;
                    metadata: unknown;
                    sessionId: string;
                    prompt: string | null;
                    operationType: string;
                    imageUrl: string;
                    generationId: string;
                    parentId: string | null;
                    label: string | null;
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
                metadata?: Record<string, unknown> | undefined;
            };
            output: {
                record: {
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
        styleTransfer: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                sessionId: string;
                generationId: string;
                imageUrl: string;
                style: "anime" | "cinematic" | "watercolor" | "oil_painting" | "pixel_art" | "neon" | "pencil_sketch" | "vintage";
                parentId?: string | undefined;
                customPrompt?: string | undefined;
                outputFormat?: "png" | "webp" | undefined;
                resolution?: "1 MP" | "2 MP" | undefined;
            };
            output: {
                imageUrl: string;
                record: {
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
                    sessionId: string;
                    generationId: string;
                    parentId?: string;
                    userId: string;
                    imageUrl: string;
                    operationType: string;
                    label?: string;
                    prompt?: string;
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
                outputFormat?: "png" | "webp" | undefined;
            };
            output: {
                variations: ({
                    imageUrl: string;
                    record: {
                        sessionId: string;
                        generationId: string;
                        parentId?: string;
                        userId: string;
                        imageUrl: string;
                        operationType: string;
                        label?: string;
                        prompt?: string;
                        metadata?: Record<string, unknown>;
                        id: `${string}-${string}-${string}-${string}-${string}`;
                    };
                } | null)[];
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
    billing: import("@trpc/server").TRPCBuiltRouter<{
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
        getTokenBalance: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                teamId: string;
            };
            output: {
                tokens: number;
                hasSubscription: boolean;
                isAgency: boolean;
                unlimited: boolean;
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
        listTokenActivity: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                teamId: string;
                limit?: number | undefined;
            };
            output: {
                data: {
                    id: string;
                    createdAt: Date;
                    description: string | null;
                    balanceAfter: string;
                    operationType: string;
                    direction: string;
                    tokens: string;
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
        listPurchasePlans: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                displayCurrency?: string | undefined;
            };
            output: {
                data: {
                    id: string;
                    name: string;
                    description: string | null;
                    zeepoPlanType: {};
                    tokenGrant: number;
                    billingCycle: string | null;
                    isPopular: boolean;
                    isRecommended: boolean;
                    isDefault: boolean;
                    highlights: unknown;
                    displayPrice: number;
                    displayCurrency: string;
                    priceUsd: number;
                    currencyUsd: string;
                }[];
                productId: string;
                productName: string;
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
