export declare const creativeBriefsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getAll: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            userId: string;
            teamId: string | null;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            background: string;
            objectives: string;
            requirements: string;
            comments: string | null;
            style: string | null;
            copy: string | null;
            mandatoryElements: string | null;
            designPreference: string | null;
            approverUserId: string | null;
            approvedBy: string | null;
            approvedAt: Date | null;
            rejectedBy: string | null;
            rejectedAt: Date | null;
            timelineStartDate: Date | null;
            timelineEndDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
            user?: {
                id: string;
                name: string;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            approver?: {
                id: string;
                name: string;
                email: string;
            } | null | undefined;
            referenceImages?: {
                id: string;
                creativeBriefId: string;
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata: unknown;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            name: string;
            userId: string;
            teamId: string | null;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            background: string;
            objectives: string;
            requirements: string;
            comments: string | null;
            style: string | null;
            copy: string | null;
            mandatoryElements: string | null;
            designPreference: string | null;
            approverUserId: string | null;
            approvedBy: string | null;
            approvedAt: Date | null;
            rejectedBy: string | null;
            rejectedAt: Date | null;
            timelineStartDate: Date | null;
            timelineEndDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
            user?: {
                id: string;
                name: string;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            approver?: {
                id: string;
                name: string;
                email: string;
            } | null | undefined;
            referenceImages?: {
                id: string;
                creativeBriefId: string;
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata: unknown;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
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
            background: string;
            objectives: string;
            requirements: string;
            teamId?: string | undefined;
            approverUserId?: string | undefined;
            comments?: string | undefined;
            style?: string | undefined;
            copy?: string | undefined;
            mandatoryElements?: string | undefined;
            designPreference?: string | undefined;
            timelineStartDate?: unknown;
            timelineEndDate?: unknown;
            referenceImages?: {
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata?: unknown;
            }[] | undefined;
        };
        output: {
            id: string;
            name: string;
            userId: string;
            teamId: string | null;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            background: string;
            objectives: string;
            requirements: string;
            comments: string | null;
            style: string | null;
            copy: string | null;
            mandatoryElements: string | null;
            designPreference: string | null;
            approverUserId: string | null;
            approvedBy: string | null;
            approvedAt: Date | null;
            rejectedBy: string | null;
            rejectedAt: Date | null;
            timelineStartDate: Date | null;
            timelineEndDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
            user?: {
                id: string;
                name: string;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            approver?: {
                id: string;
                name: string;
                email: string;
            } | null | undefined;
            referenceImages?: {
                id: string;
                creativeBriefId: string;
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata: unknown;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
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
            teamId?: string | undefined;
            background?: string | undefined;
            objectives?: string | undefined;
            requirements?: string | undefined;
            comments?: string | undefined;
            style?: string | undefined;
            copy?: string | undefined;
            mandatoryElements?: string | undefined;
            designPreference?: string | undefined;
            timelineStartDate?: unknown;
            timelineEndDate?: unknown;
            referenceImages?: {
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata?: unknown;
            }[] | undefined;
        };
        output: {
            id: string;
            name: string;
            userId: string;
            teamId: string | null;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            background: string;
            objectives: string;
            requirements: string;
            comments: string | null;
            style: string | null;
            copy: string | null;
            mandatoryElements: string | null;
            designPreference: string | null;
            approverUserId: string | null;
            approvedBy: string | null;
            approvedAt: Date | null;
            rejectedBy: string | null;
            rejectedAt: Date | null;
            timelineStartDate: Date | null;
            timelineEndDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
            user?: {
                id: string;
                name: string;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            approver?: {
                id: string;
                name: string;
                email: string;
            } | null | undefined;
            referenceImages?: {
                id: string;
                creativeBriefId: string;
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata: unknown;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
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
    updateStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            comment?: string | undefined;
        };
        output: {
            id: string;
            name: string;
            userId: string;
            teamId: string | null;
            status: "DRAFT" | "REVIEWING" | "APPROVED" | "REJECTED";
            background: string;
            objectives: string;
            requirements: string;
            comments: string | null;
            style: string | null;
            copy: string | null;
            mandatoryElements: string | null;
            designPreference: string | null;
            approverUserId: string | null;
            approvedBy: string | null;
            approvedAt: Date | null;
            rejectedBy: string | null;
            rejectedAt: Date | null;
            timelineStartDate: Date | null;
            timelineEndDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
            user?: {
                id: string;
                name: string;
                email: string;
            } | undefined;
            team?: {
                id: string;
                name: string;
                slug: string;
            } | null | undefined;
            approver?: {
                id: string;
                name: string;
                email: string;
            } | null | undefined;
            referenceImages?: {
                id: string;
                creativeBriefId: string;
                fileUrl: string;
                fileKey: string;
                fileName: string;
                fileSize: number;
                mimeType: string;
                fileMetadata: unknown;
                createdAt: Date;
                updatedAt: Date;
            }[] | undefined;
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
    listUsersForApprover: import("@trpc/server").TRPCQueryProcedure<{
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
