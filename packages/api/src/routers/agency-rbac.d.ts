export declare const agencyRbacRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    rolesList: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            name: string;
            description: string | null;
            isSystem: boolean;
            createdAt: Date;
            updatedAt: Date;
            grantCount: number;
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
    roleById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            roleId: string;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            isSystem: boolean;
            createdAt: Date;
            updatedAt: Date;
            permissionKeys: string[];
            grants: {
                key: string;
                access: "read" | "write";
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
    roleCreate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            description?: string | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            isSystem: boolean;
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
    roleUpdate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            roleId: string;
            name?: string | undefined;
            description?: string | undefined;
        };
        output: {
            id: string;
            name: string;
            description: string | null;
            isSystem: boolean;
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
    roleDelete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            roleId: string;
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
    rolePermissionsSet: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            roleId: string;
            grants: {
                key: string;
                access: "read" | "write";
            }[];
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
    userAccessGet: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            userId: string;
        };
        output: {
            userId: string;
            name: string;
            email: string;
            role: string;
            unrestricted: boolean;
            grants: {
                key: string;
                access: "read" | "write";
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
    userAccessSet: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            grants: {
                key: string;
                access: "read" | "write";
            }[];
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
    userAgencyRoleAssign: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            userId: string;
            roleId: string | null;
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
    catalog: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            entries: {
                key: string;
                module: string;
                moduleLabel: string;
                label: string;
                description: string;
            }[];
            modules: {
                id: string;
                label: string;
                keys: string[];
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
    myPermissions: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            unrestricted: boolean;
            roleId: string | null;
            roleName: string | null;
            permissions: Record<string, "read" | "write">;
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
    denialLog: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
        } | undefined;
        output: {
            id: string;
            createdAt: Date;
            userId: string;
            userEmail: string | null;
            agencyRoleId: string | null;
            agencyRoleName: string | null;
            procedurePath: string;
            procedureType: string;
            permissionKey: string;
            requiredAccess: string;
            grantedAccess: string | null;
            ipAddress: string | null;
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
