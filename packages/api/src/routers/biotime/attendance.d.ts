export declare const biotimeAttendanceRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    roster: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            terminalSn: string;
        };
        output: {
            id: string;
            empCode: string;
            name: string;
            departmentName: string | null;
            positionName: string | null;
            lastPunch: {
                punchTime: string;
                punchState: string | null;
                terminalSn: string | null;
                terminalAlias: string | null;
            } | null;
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
    latest: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            empCode: string;
        };
        output: {
            punchTime: string;
            punchState: string | null;
            terminalSn: string | null;
            terminalAlias: string | null;
        } | null;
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
    year: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            empCode: string;
            year: number;
        };
        output: {
            id: number;
            punchTime: string;
            punchState: string | null;
            terminalSn: string | null;
            terminalAlias: string | null;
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
