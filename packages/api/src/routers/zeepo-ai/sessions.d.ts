export declare const zeepoAiSessionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            userId: string;
            teamId: string | null;
            metadata: unknown;
            title: string | null;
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
            teamId?: string | undefined;
        };
        output: {
            sessions: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                title: string | null;
            }[];
            page: number;
            limit: number;
            total: number;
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
    listLibrary: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number | undefined;
            limit?: number | undefined;
            teamId?: string | undefined;
            kind?: "image" | "all" | "document" | "presentation" | undefined;
        };
        output: {
            items: {
                sessionTitle: string;
                isEditHistory: boolean;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                messageId: string | null;
                sessionId: string;
                errorMessage: string | null;
                completedAt: Date | null;
                qstashMessageId: string | null;
                startedAt: Date | null;
                prompt: string | null;
                provider: string;
                modelId: string;
                inputs: unknown;
                outputs: unknown;
                tokensDebited: string | null;
                providerCostUsdMicros: number | null;
                kind: string;
                providerRequestId: string | null;
                parentGenerationId: string | null;
            }[];
            page: number;
            limit: number;
            total: number;
        } | {
            items: ({
                sessionTitle: string;
                isEditHistory: false;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                messageId: string | null;
                sessionId: string;
                errorMessage: string | null;
                completedAt: Date | null;
                qstashMessageId: string | null;
                startedAt: Date | null;
                prompt: string | null;
                provider: string;
                modelId: string;
                inputs: unknown;
                outputs: unknown;
                tokensDebited: string | null;
                providerCostUsdMicros: number | null;
                kind: string;
                providerRequestId: string | null;
                parentGenerationId: string | null;
            } | {
                id: string;
                sessionId: string;
                userId: string;
                teamId: string | null;
                messageId: string | null;
                kind: "image";
                provider: string;
                status: "COMPLETED";
                progress: null;
                errorMessage: null;
                url: string;
                thumbnailUrl: null;
                title: string;
                description: string | null;
                prompt: string | null;
                outputs: {
                    imageUrl: string;
                };
                metadata: {
                    operationType: string;
                    parentGenerationId: string;
                    isEditHistory: boolean;
                };
                tokensDebited: string | null;
                providerCostUsdMicros: number | null;
                modelId: string | null;
                providerRequestId: string | null;
                parentGenerationId: string;
                createdAt: Date;
                updatedAt: Date;
                sessionTitle: string;
                isEditHistory: true;
            })[];
            page: number;
            limit: number;
            total: number;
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
    openSupportTicket: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            phone?: string | null | undefined;
            intent?: "support" | "sales" | undefined;
        };
        output: {
            _tool: "create_support_ticket";
            ok: true;
            alreadyOpen: boolean;
            ticketId: string;
            ticketNumber: string;
            intent: import("../../lib/create-ai-support-ticket").AiSupportTicketIntent;
            subject: string;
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
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                title: string | null;
            };
            messages: {
                id: string;
                createdAt: Date;
                role: string;
                status: string;
                metadata: unknown;
                content: string | null;
                toolCalls: unknown;
                toolCallId: string | null;
                sessionId: string;
                reasoning: string | null;
                inputTokens: number | null;
                outputTokens: number | null;
                cacheReadTokens: number | null;
                cacheWriteTokens: number | null;
            }[];
            generations: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                messageId: string | null;
                sessionId: string;
                errorMessage: string | null;
                completedAt: Date | null;
                qstashMessageId: string | null;
                startedAt: Date | null;
                prompt: string | null;
                provider: string;
                modelId: string;
                inputs: unknown;
                outputs: unknown;
                tokensDebited: string | null;
                providerCostUsdMicros: number | null;
                kind: string;
                providerRequestId: string | null;
                parentGenerationId: string | null;
            }[];
            attachments: {
                url: string;
                id: string;
                name: string;
                createdAt: Date;
                userId: string;
                metadata: unknown;
                messageId: string | null;
                mimeType: string;
                storageKey: string | null;
                sessionId: string;
                sizeBytes: number | null;
            }[];
            toolInvocations: {
                id: string;
                createdAt: Date;
                status: string;
                messageId: string | null;
                result: unknown;
                toolName: string;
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
    updateTitle: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            title: string;
        };
        output: {
            id: string;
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
            ok: boolean;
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
    checkWelcomeEligibility: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
        };
        output: {
            eligible: boolean;
            reason?: string;
            tokensIfGranted: number;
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
    /** Actually attempt the one-time welcome grant (idempotent). */
    claimWelcomeGrant: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId: string;
        };
        output: import("../../lib/zeepo-ai-free-token-grant").FreeTokenGrantResult;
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
