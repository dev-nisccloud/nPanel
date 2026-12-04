export declare const webDesignQuotesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
            name: string;
            email: string;
            phone: string;
            companyName: string;
            projectType: "OTHER" | "NEW_WEBSITE" | "REDESIGN" | "ECOMMERCE" | "LANDING_PAGE" | "WEB_APP";
            projectDescription: string;
            budget: string;
            domain?: string | undefined;
            targetLaunchDate?: unknown;
        };
        output: {
            id: string;
            createdAt: Date;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
            offset?: number | undefined;
            status?: "PENDING" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CONTACTED" | "QUOTED" | undefined;
        };
        output: {
            items: {
                id: string;
                name: string;
                email: string;
                phone: string;
                companyName: string;
                domain: string | null;
                projectType: "OTHER" | "NEW_WEBSITE" | "REDESIGN" | "ECOMMERCE" | "LANDING_PAGE" | "WEB_APP";
                projectDescription: string;
                budget: string;
                targetLaunchDate: Date | null;
                status: "PENDING" | "ACCEPTED" | "EXPIRED" | "DECLINED" | "CONTACTED" | "QUOTED";
                submittedById: string | null;
                createdAt: Date;
                updatedAt: Date;
            }[];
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
}>>;
