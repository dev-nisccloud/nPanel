export declare const emailMarketingDomainsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * Create a new email domain
     * Adds domain to Resend and stores in our database
     */
    create: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domainName: string;
            teamId?: string | null | undefined;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED";
            resendDomainId: string | null;
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            verificationStatus: string | null;
            verificationData: unknown;
            dnsRecords: unknown;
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
    /**
     * Get domain by ID
     */
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED";
            resendDomainId: string | null;
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            verificationStatus: string | null;
            verificationData: unknown;
            dnsRecords: unknown;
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
    /**
     * List email domains with filters
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | null | undefined;
            status?: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED" | undefined;
            search?: string | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            domains: {
                id: string;
                domainName: string;
                status: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED";
                resendDomainId: string | null;
                userId: string;
                teamId: string | null;
                createdAt: Date;
                updatedAt: Date;
                verifiedAt: Date | null;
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
    /**
     * Update email domain
     */
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            domainName?: string | undefined;
            verificationStatus?: string | null | undefined;
            verificationData?: unknown;
            dnsRecords?: unknown;
            status?: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED" | undefined;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED";
            resendDomainId: string | null;
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            verificationStatus: string | null;
            verificationData: unknown;
            dnsRecords: unknown;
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
    /**
     * Delete email domain
     */
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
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
    /**
     * Verify domain with Resend
     */
    verify: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "EXPIRED";
            resendDomainId: string | null;
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            verificationStatus: string | null;
            verificationData: unknown;
            dnsRecords: unknown;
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
