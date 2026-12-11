export declare const nebChatRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Step 1: generate Nano Banana creative mockup */
    startBuild: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            brief: {
                companyName?: string | undefined;
                productName?: string | undefined;
                audience?: string | undefined;
                goal?: string | undefined;
                tone?: string | undefined;
                emailType?: string | undefined;
                instructions?: string | undefined;
                brandColors?: string[] | undefined;
                ctaUrl?: string | undefined;
                websiteUrl?: string | undefined;
                logoUrl?: string | undefined;
                companyContext?: string | undefined;
                webSearchFound?: boolean | undefined;
            };
        };
        output: {
            jobId: `${string}-${string}-${string}-${string}-${string}`;
            brandPreview: {
                logoUrl: string | null;
                brandColors: string[];
                companyContext: string | null;
                webSearchFound: boolean;
                warnings: string[];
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
    /** Step 2: user approved mockup → build HTML + hydrate images */
    approveBuild: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
        };
        output: {
            jobId: `${string}-${string}-${string}-${string}-${string}`;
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
    /** Regenerate HTML from the approved creative mockup (new build variation). */
    retryHtmlBuild: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
        };
        output: {
            jobId: `${string}-${string}-${string}-${string}-${string}`;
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
    /** Zeepo-style chat - routes by workflow phase */
    sendMessage: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            message: string;
            currentHtml?: string | undefined;
            intent?: "edit" | "full_revamp" | undefined;
        };
        output: {
            jobId: null;
            refused: true;
            intent?: undefined;
        } | {
            jobId: `${string}-${string}-${string}-${string}-${string}`;
            intent: "edit" | "full_revamp";
            refused?: undefined;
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
    getRevisionUndoState: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            available: boolean;
            canUndo: boolean;
            canRedo: boolean;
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
    undoAiRevision: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
        };
        output: {
            html: string;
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
    redoAiRevision: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
        };
        output: {
            html: string;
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
    /** Generate another design variation - reuses stored brief + webContext */
    generateVariation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
        };
        output: {
            jobId: `${string}-${string}-${string}-${string}-${string}`;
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
    /** Select which variation to use for building the HTML email */
    selectVariation: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            designId: string;
            variationId: string;
        };
        output: {
            url: string;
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
    jobStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            designId: string;
        };
        output: {
            aiStatus: string;
            workflowPhase: string;
            creativeDesignUrl: string | null;
            job: {
                id: string;
                type: string;
                status: string;
                errorMessage: string | null;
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
}>>;
