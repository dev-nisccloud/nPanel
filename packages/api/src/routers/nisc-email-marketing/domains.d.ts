export declare const niscEmailMarketingDomainsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Agency-only helper: list all VERIFIED domains in DB (no team filter).
     * Used by agency-side campaign creation dropdown.
     */
    listAllVerified: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            teamId?: string | undefined;
        } | undefined;
        output: {
            domains: {
                id: string;
                domainName: string;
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
    sendTestEmail: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domainId: string;
            to: string;
            cc?: string[] | undefined;
            bcc?: string[] | undefined;
        };
        output: {
            ok: boolean;
            messageId: string | null;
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
    delete: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            ok: boolean;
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
    listLegacy: import("@trpc/server").TRPCQueryProcedure<{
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
    add: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domainName: string;
            teamId?: string | null | undefined;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "DELETING";
            dkimStatus: "NotStarted" | "Pending" | "Success" | "Failed" | "TemporaryFailure";
            mailFromMode: "DEFAULT" | "CUSTOM";
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            dkimTokens: string[];
            feedbackForwardingDisabled: boolean;
            mailFromStatus?: string | null | undefined;
            dnsRecords?: unknown;
            mailFromDomain?: string | null | undefined;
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
    linkOrganization: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            teamId: string;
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
    verifyCheck: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            domainName: string;
            status: "PENDING" | "FAILED" | "VERIFIED" | "DELETING";
            dkimStatus: "NotStarted" | "Pending" | "Success" | "Failed" | "TemporaryFailure";
            mailFromMode: "DEFAULT" | "CUSTOM";
            userId: string;
            teamId: string | null;
            createdAt: Date;
            updatedAt: Date;
            verifiedAt: Date | null;
            dkimTokens: string[];
            feedbackForwardingDisabled: boolean;
            mailFromStatus?: string | null | undefined;
            dnsRecords?: unknown;
            mailFromDomain?: string | null | undefined;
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
            teamId?: string | null | undefined;
            status?: "PENDING" | "FAILED" | "VERIFIED" | "DELETING" | undefined;
            search?: string | null | undefined;
            limit?: number | undefined;
            offset?: number | undefined;
        };
        output: {
            domains: {
                id: string;
                domainName: string;
                status: "PENDING" | "FAILED" | "VERIFIED" | "DELETING";
                dkimStatus: "NotStarted" | "Pending" | "Success" | "Failed" | "TemporaryFailure";
                mailFromMode: "DEFAULT" | "CUSTOM";
                userId: string;
                teamId: string | null;
                createdAt: Date;
                updatedAt: Date;
                verifiedAt: Date | null;
                mailFromStatus?: string | null | undefined;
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
    remove: import("@trpc/server").TRPCMutationProcedure<{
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
}>>;
