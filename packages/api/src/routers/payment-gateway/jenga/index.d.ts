/**
 * Jenga card payment gateway router (hosted redirect checkout).
 */
export declare const jengaRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../../..").Context;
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
     * Initiate Jenga card payment. Returns checkoutUrl + paymentData for browser POST form.
     */
    initiateCardPayment: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            customerFirstName: string;
            customerLastName: string;
            customerEmail: string;
            customerPhone: string;
            customerAddress: string;
            customerPostalCodeZip: string;
            countryCode: string;
            amount: number;
            productDescription: string;
            currency?: "KES" | "USD" | "EUR" | "GBP" | "TZS" | "UGX" | undefined;
            productType?: "Service" | "Product" | undefined;
            paymentTimeLimit?: string | undefined;
            teamId?: string | undefined;
            orderIntent?: {
                source: "invoice" | "buy_now" | "global_buy_now" | "storefront";
                returnOrigin: string;
                returnPath?: string | undefined;
                items?: unknown[] | undefined;
                currency?: string | undefined;
                teamId?: string | undefined;
                billedForUserId?: string | undefined;
                skipInvoice?: boolean | undefined;
                cart?: unknown;
                planId?: string | undefined;
                productId?: string | undefined;
                billingCycle?: string | undefined;
                primaryDomain?: string | undefined;
                invoiceId?: string | undefined;
                invoiceReturnPath?: string | undefined;
            } | undefined;
        };
        output: {
            success: boolean;
            data: {
                paymentTransactionId: `${string}-${string}-${string}-${string}-${string}`;
                orderReference: string;
                checkoutUrl: string;
                paymentData: Record<string, string>;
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
     * DB-only payment status by order reference (after callback/IPN).
     * Includes stored order intent so the return page can call createFromPayment.
     */
    getPaymentStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            orderReference: string;
        };
        output: {
            success: boolean;
            data: {
                paymentTransactionId: string;
                orderReference: string;
                status: string;
                amount: string;
                paidAmount: string | null;
                currency: string;
                gatewayTransactionId: string | null;
                receiptNumber: string | null;
                gatewayMessage: string | null;
                source: "invoice" | "buy_now" | "global_buy_now" | "storefront" | undefined;
                invoiceId: string | null;
                invoiceReturnPath: string | null;
                orderIntent: {
                    items: unknown[] | undefined;
                    currency: string | undefined;
                    teamId: string | undefined;
                    billedForUserId: string | undefined;
                    skipInvoice: boolean | undefined;
                    cart: unknown;
                    planId: string | undefined;
                    productId: string | undefined;
                    billingCycle: string | undefined;
                    primaryDomain: string | undefined;
                } | null;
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
}>>;
