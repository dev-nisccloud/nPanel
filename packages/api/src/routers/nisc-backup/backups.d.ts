import { type BackupItem, type BackupSnapshot, type NiscBackupListResponse } from "../../types/nisc-backup";
export declare const niscBackupBackupsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
        input: {
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
            orderby?: string | undefined;
            order?: "asc" | "desc" | undefined;
            type?: number | undefined;
            contains?: number | undefined;
            account_id?: string | undefined;
            destination_id?: string | undefined;
        };
        output: NiscBackupListResponse<BackupSnapshot>;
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
    listForAccount: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            account_id: string;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
            orderby?: string | undefined;
            order?: "asc" | "desc" | undefined;
            type?: number | undefined;
            contains?: number | undefined;
            destination_id?: string | undefined;
        };
        output: {
            backups: Record<string, unknown>[];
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
    listLatestForAccounts: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            account_id?: string | undefined;
            username?: string | undefined;
            type?: number | undefined;
            contains?: number | undefined;
            destination_id?: string | undefined;
        };
        output: unknown;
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
    listForType: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            type?: number | undefined;
            contains?: number | undefined;
        };
        output: NiscBackupListResponse<BackupSnapshot>;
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
    listForTypeName: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            account_id: string;
            name: string;
            page?: number | undefined;
            limit?: number | undefined;
            search?: string | undefined;
            orderby?: string | undefined;
            order?: "asc" | "desc" | undefined;
            type?: number | undefined;
            contains?: number | undefined;
        };
        output: NiscBackupListResponse<BackupSnapshot>;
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
    listAccountsByFilters: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            filter: Record<string, unknown>;
        };
        output: unknown;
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
    getItems: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            _id?: string | undefined;
            parent_id?: string | undefined;
        };
        output: {
            items: BackupItem[];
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
    getItem: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            _id: string;
            parent_id?: string | undefined;
        };
        output: BackupItem;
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
    addQueueItems: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            items: {
                parent_id: string;
                type: number;
                item_id?: string | undefined;
                username?: string | undefined;
            }[];
        };
        output: unknown;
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
    manageLock: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            _id: string;
            lock: number;
        };
        output: unknown;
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
