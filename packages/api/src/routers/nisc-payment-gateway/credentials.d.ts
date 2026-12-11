/**
 * Nisc Payment Gateway - Credentials Management
 *
 * Manage encrypted payment provider credentials
 */
export declare const credentialsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Add encrypted credentials for merchant
     */
    add: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            merchantId: string;
            provider: "MPESA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE";
            environment: "SANDBOX" | "PRODUCTION";
            credentials: any;
        };
        output: {
            success: boolean;
            credentials: {
                id: string;
                provider: string;
                environment: string;
                isActive: boolean;
            };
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
     * List credentials for merchant (encrypted fields hidden)
     */
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            merchantId: string;
            provider?: "MPESA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE" | undefined;
        };
        output: {
            credentials: {
                id: string;
                provider: string;
                environment: string;
                isActive: boolean;
                lastVerifiedAt: Date | null;
                verificationStatus: string | null;
                createdAt: Date;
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
    /**
     * Get decrypted credentials (SECURITY SENSITIVE - use sparingly)
     */
    getDecrypted: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            credentials: import("../../lib/nisc-payment-gateway-encryption").ProviderCredentials;
            provider: string;
            environment: string;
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
     * Update credentials
     */
    update: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            id: string;
            credentials: any;
            environment?: "SANDBOX" | "PRODUCTION" | undefined;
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
     * Deactivate credentials
     */
    deactivate: import("@trpc/server").TRPCMutationProcedure<{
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
     * Test credentials before saving
     * Validates that the provided credentials can authenticate with the payment provider
     */
    test: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            provider: "MPESA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE";
            environment: "SANDBOX" | "PRODUCTION";
            credentials: any;
        };
        output: {
            success: boolean;
            message: any;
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
