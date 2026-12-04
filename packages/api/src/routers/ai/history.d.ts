export declare const aiHistoryRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getHistory: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            id: string;
            title: string | null;
            lastMessage: string | null;
            timestamp: Date;
            status: "ACTIVE" | "ESCALATED" | "CLOSED";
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
            userId: string;
            teamId: string | null;
            title: string | null;
            status: "ACTIVE" | "ESCALATED" | "CLOSED";
            createdAt: Date;
            updatedAt: Date;
            closedAt: Date | null;
            messages?: {
                id: string;
                chatId: string;
                role: "user" | "system" | "assistant" | "tool";
                content: string | null;
                toolCalls: any;
                toolCallId: string | null;
                metadata: any;
                createdAt: Date;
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
}>>;
