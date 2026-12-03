import { type Context } from "../trpc";
export declare const paymentTransactionsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * Agency only: record an external payment (M-Pesa receipt, bank transfer, etc.) in payment_transaction
     * so checkout can proceed via createFromPayment using the returned checkoutRequestId.
     */
    recordManual: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transactionReference: string;
            amount: number;
            currency?: string | undefined;
            gateway?: "MPESA" | "OTHER" | "JENGA" | undefined;
            accountReference?: string | undefined;
            transactionDesc?: string | undefined;
            teamId?: string | undefined;
            notes?: string | undefined;
            billedForUserId?: string | undefined;
        };
        output: {
            transactionId: `${string}-${string}-${string}-${string}-${string}`;
            checkoutRequestId: string;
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
     * Staff only: payments that succeeded but never produced an order (browser closed, a network
     * error after paying, ...). Only payments whose cart was saved at checkout can be listed.
     */
    listUnmatched: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            id: string;
            customerName: string | null;
            customerEmail: string | null;
            organization: string | null;
            gateway: string;
            currency: string;
            paidAmount: number;
            expectedAmount: number | null;
            reference: string | null;
            phoneNumber: string | null;
            paidAt: Date;
            lines: {
                product: string;
                detail: string | null;
            }[];
            canComplete: boolean;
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
    /** Staff only: create the order for a paid-but-unmatched payment from the cart saved at checkout. */
    completeUnmatched: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transactionId: string;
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
    /** Staff only: take a payment off the unmatched list, flagging it for a refund or dismissing it. */
    resolveUnmatched: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transactionId: string;
            action: "REFUND_NEEDED" | "DISMISSED";
            note?: string | undefined;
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
    list: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            limit?: number | undefined;
            offset?: number | undefined;
            status?: "PENDING" | "PROCESSING" | "FAILED" | "CANCELLED" | "REFUNDED" | "SUCCESS" | "PARTIALLY_REFUNDED" | undefined;
            gateway?: "MPESA" | "OTHER" | "JENGA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE" | undefined;
            teamId?: string | undefined;
            unassignedOnly?: boolean | undefined;
        };
        output: {
            transactions: {
                id: string;
                userId: string;
                teamId: string | null;
                userName: string | null;
                teamName: string | null;
                gateway: "MPESA" | "OTHER" | "JENGA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE";
                status: "PENDING" | "PROCESSING" | "FAILED" | "CANCELLED" | "REFUNDED" | "SUCCESS" | "PARTIALLY_REFUNDED";
                amount: string;
                currency: string;
                accountReference: string | null;
                transactionDesc: string | null;
                receiptNumber: string | null;
                initiatedAt: Date;
                processedAt: Date | null;
                failedAt: Date | null;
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
    getById: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            id: string;
        };
        output: {
            id: string;
            userId: string;
            teamId: string | null;
            userName: string | null;
            teamName: string | null;
            gateway: "MPESA" | "OTHER" | "JENGA" | "STRIPE" | "PAYPAL" | "FLUTTERWAVE";
            gatewayStatus: string | null;
            gatewayMessage: string | null;
            gatewayTransactionId: string | null;
            merchantRequestId: string | null;
            checkoutRequestId: string | null;
            receiptNumber: string | null;
            amount: string;
            paidAmount: string | null;
            currency: string;
            accountReference: string | null;
            transactionDesc: string | null;
            phoneNumber: string | null;
            status: "PENDING" | "PROCESSING" | "FAILED" | "CANCELLED" | "REFUNDED" | "SUCCESS" | "PARTIALLY_REFUNDED";
            rawResponse: unknown;
            rawError: unknown;
            initiatedAt: Date;
            processedAt: Date | null;
            failedAt: Date | null;
            refundedAt: Date | null;
            notes: string | null;
            metadata: unknown;
            createdAt: Date;
            updatedAt: Date;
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
     * Get summary statistics for payment transactions
     */
    getSummary: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            total: number;
            success: number;
            pending: number;
            failed: number;
            processing: number;
            completedTotal: number;
            activeTotal: number;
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
