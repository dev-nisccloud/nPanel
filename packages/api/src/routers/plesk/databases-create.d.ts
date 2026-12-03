export declare const databasesCreateRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            siteId: number;
            name: string;
            username: string;
            engine?: "mysql" | "mariadb" | "postgresql" | undefined;
            type?: "mysql" | "postgresql" | "mssql" | undefined;
            dbServerId?: number | undefined;
            password?: string | undefined;
        };
        output: {
            databaseId: number;
            userId: number;
            name: string;
            username: string;
            password: string;
            type: string;
            engine: "mysql" | "mariadb" | "postgresql";
            engineLabel: string;
            version: string | null;
            localHost: string;
            remoteHost: string;
            port: number;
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
