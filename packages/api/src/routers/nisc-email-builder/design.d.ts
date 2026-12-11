export declare const nebDesignRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            name: string;
            teamId?: string | undefined;
            brandKitId?: string | undefined;
        };
        output: {
            id: `${string}-${string}-${string}-${string}-${string}`;
            sessionId: `${string}-${string}-${string}-${string}-${string}`;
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
    linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            teamId: string;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            page?: number | undefined;
            limit?: number | undefined;
            teamId?: string | undefined;
        };
        output: {
            data: {
                isPublic: boolean;
                description: string | null;
                id: string;
                name: string;
                thumbnailUrl: string | null;
                workflowPhase: string;
                updatedAt: Date;
                createdAt: Date;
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
    get: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            lastFailure: {
                message: string;
                at: Date | null;
            } | null;
            id: string;
            name: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            teamId: string | null;
            metadata: unknown;
            subject: string | null;
            thumbnailUrl: string | null;
            saveStatus: string;
            lastSaveError: string | null;
            aiStatus: string;
            clientVersion: number;
            lastSavedAt: Date | null;
            htmlContent: string;
            textContent: string | null;
            preheader: string | null;
            brandKitId: string | null;
            brief: unknown;
            creativeDesignUrl: string | null;
            creativeDesignPrompt: string | null;
            designPlan: unknown;
            currentVersionId: string | null;
            workflowPhase: string;
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                designId: string;
                messages: {
                    id: string;
                    role: string;
                    createdAt: Date;
                    metadata: unknown;
                    content: string;
                    sessionId: string;
                }[];
            } | null;
            versions: {
                id: string;
                createdAt: Date;
                messageId: string | null;
                designId: string;
                htmlContent: string;
                textContent: string | null;
                versionNumber: number;
                changeSummary: string | null;
                trigger: string;
                validationReport: unknown;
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
    updateMeta: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            name?: string | undefined;
            subject?: string | undefined;
            preheader?: string | undefined;
            brandKitId?: string | null | undefined;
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
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId?: string | undefined;
            id?: string | undefined;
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
            designId?: string | undefined;
            id?: string | undefined;
        };
        output: {
            data: {
                id: string;
                name: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                subject: string | null;
                thumbnailUrl: string | null;
                saveStatus: string;
                lastSaveError: string | null;
                aiStatus: string;
                clientVersion: number;
                lastSavedAt: Date | null;
                htmlContent: string;
                textContent: string | null;
                preheader: string | null;
                brandKitId: string | null;
                brief: unknown;
                creativeDesignUrl: string | null;
                creativeDesignPrompt: string | null;
                designPlan: unknown;
                currentVersionId: string | null;
                workflowPhase: string;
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
    saveHtmlContent: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            html: string;
            clientVersion?: number | undefined;
        };
        output: {
            success: boolean;
            data: {
                id: string;
                name: string;
                userId: string;
                teamId: string | null;
                status: string;
                subject: string | null;
                preheader: string | null;
                htmlContent: string;
                textContent: string | null;
                thumbnailUrl: string | null;
                brandKitId: string | null;
                brief: unknown;
                metadata: unknown;
                creativeDesignUrl: string | null;
                creativeDesignPrompt: string | null;
                designPlan: unknown;
                currentVersionId: string | null;
                workflowPhase: string;
                aiStatus: string;
                saveStatus: string;
                lastSaveError: string | null;
                clientVersion: number;
                lastSavedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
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
    saveHtml: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            html: string;
            changeSummary?: string | undefined;
            inPlace?: boolean | undefined;
            clientVersion?: number | undefined;
        };
        output: {
            success: boolean;
            skipped: boolean;
            versionId: string | null;
            htmlContent: string;
            warnings: string[];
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
    exportHtml: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            html: string;
            text: string | null;
            subject: string | null;
            preheader: string | null;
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
    restoreVersion: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            versionId: string;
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
