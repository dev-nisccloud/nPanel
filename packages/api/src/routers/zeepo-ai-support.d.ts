/**
 * Live AI Support sessions for the FAB (guest cookie or authenticated user).
 * Does not require a Zeepo AI wallet. Sessions are tagged surface=support_fab
 * so they never mix into the Zeepo AI product history.
 */
import type { Context } from "../context";
export declare const zeepoAiSupportRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: Context;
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
    getOrCreate: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            teamId?: string | undefined;
        };
        output: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            userId: string;
            teamId: string | null;
            metadata: unknown;
            title: string | null;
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
    getSession: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            session: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                title: string | null;
            };
            messages: {
                id: string;
                createdAt: Date;
                role: string;
                status: string;
                metadata: unknown;
                content: string | null;
            }[];
            toolInvocations: {
                id: string;
                status: string;
                messageId: string | null;
                result: unknown;
                toolName: string;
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
    openTicket: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            sessionId: string;
            phone?: string | null | undefined;
            intent?: "support" | "sales" | undefined;
        };
        output: {
            _tool: "create_support_ticket";
            ok: true;
            alreadyOpen: boolean;
            ticketId: string;
            ticketNumber: string;
            intent: import("../lib/create-ai-support-ticket").AiSupportTicketIntent;
            subject: string;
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
    guest: import("@trpc/server").TRPCBuiltRouter<{
        ctx: Context;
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
        getOrCreate: import("@trpc/server").TRPCMutationProcedure<{
            input: void;
            output: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                userId: string;
                teamId: string | null;
                metadata: unknown;
                title: string | null;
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
        getSession: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    status: string;
                    userId: string;
                    teamId: string | null;
                    metadata: unknown;
                    title: string | null;
                };
                messages: {
                    id: string;
                    createdAt: Date;
                    role: string;
                    status: string;
                    metadata: unknown;
                    content: string | null;
                }[];
                toolInvocations: {
                    id: string;
                    status: string;
                    messageId: string | null;
                    result: unknown;
                    toolName: string;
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
        openTicket: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                sessionId: string;
                phone?: string | null | undefined;
                intent?: "support" | "sales" | undefined;
            };
            output: {
                _tool: "create_support_ticket";
                ok: true;
                alreadyOpen: boolean;
                ticketId: string;
                ticketNumber: string;
                intent: import("../lib/create-ai-support-ticket").AiSupportTicketIntent;
                subject: string;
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
}>>;
