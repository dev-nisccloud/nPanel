import { type TeamPermissionKey } from "../lib/team-permissions/catalog";
export declare const teamPermissionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        input: {
            teamId: string;
        };
        output: {
            teamId: string;
            memberId: string;
            role: string;
            isOwner: boolean;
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
    getMemberPermissions: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId: string;
            memberId: string;
        };
        output: {
            memberId: string;
            userId: string;
            role: string;
            isOwner: boolean;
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
    setMemberPermissions: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId: string;
            memberId: string;
            permissions: {
                key: string;
                access: "none" | "read" | "write";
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
}>>;
export type { TeamPermissionKey };
