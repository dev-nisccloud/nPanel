/**
 * Payment Gateway Router
 *
 * This router contains all payment gateway integrations.
 * Currently supports:
 * - M-Pesa (Kenya)  STK Push
 * - Jenga  hosted card checkout
 *
 * Future gateways can be added here:
 * - Stripe
 * - PayPal
 * - Flutterwave
 * - etc.
 */
export declare const paymentGatewayRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    mpesa: import("@trpc/server").TRPCBuiltRouter<{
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
        initiateStkPush: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                phoneNumber: string;
                amount: number;
                accountReference: string;
                transactionDesc?: string | undefined;
                callbackUrl?: string | undefined;
                teamId?: string | undefined;
                checkoutTotalIncVat?: number | undefined;
                billedForUserId?: string | undefined;
                invoiceId?: string | undefined;
                orderIntent?: {
                    items: {
                        productId: string;
                        itemPrice: string;
                        itemSubtotal: string;
                        productPlanId?: string | null | undefined;
                        billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "CUSTOM" | "TRIENNIALLY" | "QUADRENNIALLY" | "ONE_TIME" | undefined;
                        primaryDomain?: string | undefined;
                        description?: string | undefined;
                        domainSubscriptionId?: string | undefined;
                        metadata?: Record<string, unknown> | null | undefined;
                    }[];
                    currency?: string | undefined;
                    skipInvoice?: boolean | undefined;
                } | undefined;
            };
            output: {
                success: boolean;
                data: {
                    transactionId: `${string}-${string}-${string}-${string}-${string}`;
                    merchantRequestId: string;
                    checkoutRequestId: string;
                    responseCode: string;
                    responseDescription: string;
                    customerMessage: string;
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
        getPaymentStatusByCheckoutId: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                checkoutRequestId: string;
            };
            output: {
                status: null;
                resultCode: null;
                resultDesc: null;
            } | {
                status: string;
                resultCode: string | null;
                resultDesc: string | null;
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
        queryStkPush: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                checkoutRequestId: string;
            };
            output: {
                success: boolean;
                data: {
                    responseCode: string;
                    responseDescription: string;
                    merchantRequestId: string;
                    checkoutRequestId: string;
                    resultCode: string;
                    resultDesc: string;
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
    jenga: import("@trpc/server").TRPCBuiltRouter<{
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
}>>;
