export declare const storefrontLeadsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    submit: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            name: string;
            email: string;
            phone?: string | undefined;
            company?: string | undefined;
            service?: string | undefined;
            serviceName?: string | undefined;
            budget?: string | undefined;
            message?: string | undefined;
            plan?: string | undefined;
            planPrice?: string | undefined;
            source?: "contact" | "chat" | undefined;
            attribution?: {
                channel?: string | undefined;
                source?: string | undefined;
                medium?: string | undefined;
                campaign?: string | undefined;
                term?: string | undefined;
                landing?: string | undefined;
                referrer?: string | undefined;
                firstChannel?: string | undefined;
                firstSource?: string | undefined;
            } | undefined;
            elapsedMs?: number | undefined;
            captchaToken?: string | undefined;
        };
        output: {
            ok: true;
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
