export declare const databasesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getBySiteId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            siteId: number;
        };
        output: {
            raw: string;
            parsed: Record<string, unknown>;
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
    listBySiteId: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            siteId: number;
        };
        output: import("../../lib/plesk/database-ops").PleskDatabaseCatalog;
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
    getRelatedSites: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            siteId: number;
        };
        output: {
            relatedSites: Record<string, import("../../lib/plesk/database-related-site").RelatedSite>;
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
    getConnectionInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            siteId: number;
            databaseId: number;
            teamId?: string | undefined;
        };
        output: {
            databaseId: number;
            name: string;
            type: string;
            engine: "mysql" | "other" | "mariadb" | "postgresql";
            engineLabel: string;
            version: string | null;
            sizeBytes: number | null;
            localHost: string;
            remoteHost: string;
            port: number;
            users: import("../../lib/plesk/database-ops").PleskDatabaseUserSummary[];
            defaultUserId: number | null;
            defaultUserLogin: string | null;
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
    getPhpMyAdminUrl: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            siteId: number;
            databaseId: number;
            teamId?: string | undefined;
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
}>>;
