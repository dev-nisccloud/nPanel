export declare const manageUsersRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        input: Record<string, never> | undefined;
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "CUSTOMER" | "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            agencyRoleId: string | null;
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
            userId: string;
        };
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "CUSTOMER" | "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            agencyRoleId: string | null;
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
            email: string;
            role: "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER";
        };
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "CUSTOMER" | "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            agencyRoleId: string | null;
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
            userId: string;
            name?: string | undefined;
            email?: string | undefined;
            role?: "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER" | undefined;
        };
        output: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            role: "CUSTOMER" | "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER";
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
            image: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            agencyRoleId: string | null;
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
    changeStatus: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            status: "ACTIVE" | "SUSPENDED" | "BANNED" | "DEACTIVATED";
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
    requestPasswordReset: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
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
    getSessions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            id: string;
            token: string;
            expiresAt: Date;
            createdAt: Date;
            updatedAt: Date;
            ipAddress: string | null;
            userAgent: string | null;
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
    getProfile: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
            address: string | null;
            city: string | null;
            state: string | null;
            country: string | null;
            postalCode: string | null;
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
    updateProfile: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            name?: string | undefined;
            firstName?: string | undefined;
            lastName?: string | undefined;
            phone?: string | undefined;
            address?: string | undefined;
            city?: string | undefined;
            state?: string | undefined;
            country?: string | undefined;
            postalCode?: string | undefined;
        };
        output: {
            success: boolean;
            message?: string | undefined;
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
