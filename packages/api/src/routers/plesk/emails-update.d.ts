/** Product cap shown on the mail form. Plesk node: outgoing-messages-mbox-limit. */
export declare const MAX_OUTGOING_MESSAGES_PER_DAY = 120;
export declare const emailsUpdateRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            siteId: number;
            name: string;
            password?: string | undefined;
            passwordType?: "plain" | "crypt" | undefined;
            antivir?: "off" | "out" | "in" | "inout" | undefined;
            outgoingMessagesLimit?: number | undefined;
            description?: string | undefined;
            forwarding?: {
                enabled?: boolean | undefined;
                addresses?: string[] | undefined;
            } | undefined;
            previousForwardingAddresses?: string[] | undefined;
            aliases?: string[] | undefined;
            previousAliases?: string[] | undefined;
            autoresponder?: {
                enabled?: boolean | undefined;
                subject?: string | undefined;
                content?: string | undefined;
                contentType?: string | undefined;
                charset?: string | undefined;
                endDate?: string | undefined;
            } | undefined;
            mailbox?: {
                enabled?: boolean | undefined;
                quota?: number | undefined;
            } | undefined;
        };
        output: {
            message: string;
            summary: {
                total: number;
                successful: number;
                failed: number;
            };
            success: boolean;
            mailName: string;
            siteId: number;
            operationsPerformed: string[];
            fieldResults: Record<string, any>;
            warnings: string[];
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
