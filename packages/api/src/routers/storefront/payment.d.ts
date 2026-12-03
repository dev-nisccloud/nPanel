/**
 * Storefront payment procedures.
 *
 * All procedures here are gated by a storefrontToken  a short-lived HMAC-signed
 * token issued at registration time. No full session is required.
 *
 * - initiateStkPush: initiate M-Pesa STK Push for the checkout session
 * - pollPaymentStatus / queryStkPush: Daraja-first status (instant terminal feedback)
 *
 * Security:
 *  • Token is verified on every call (signature + expiry).
 *  • Checkout amount is always re-computed server-side from the cart payload.
 *  • Returns minimal data  no transaction IDs, no raw M-Pesa fields.
 */
export declare const storefrontPaymentRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    getPaystackAvailability: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            enabled: boolean;
            usdEnabled: boolean;
            kesEnabled: boolean;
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
    initiatePaystackCheckout: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            storefrontToken: string;
            cart: {
                handoff?: string | undefined;
                currency?: "USD" | "KES" | undefined;
                billingCountry?: string | undefined;
                main?: {
                    serviceType?: string | undefined;
                    planId?: string | undefined;
                    productId?: string | undefined;
                    planName?: string | undefined;
                    productName?: string | undefined;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                    locationName?: string | undefined;
                    bundleDomains?: string[] | undefined;
                    transferProvider?: "kenic" | "openprovider" | undefined;
                    providerPriceAmount?: number | undefined;
                    providerPriceCurrency?: string | undefined;
                    customerPriceAmount?: number | undefined;
                    customerPriceCurrency?: string | undefined;
                } | undefined;
                transferAuthCode?: string | undefined;
                upsellDomain?: {
                    domain: string;
                    isExisting?: boolean | undefined;
                    isTransfer?: boolean | undefined;
                    provider?: "kenic" | "openprovider" | undefined;
                } | undefined;
                upsellHosting?: {
                    serviceType: "web_hosting" | "email_hosting" | "wordpress_hosting";
                    planId: string;
                    billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY";
                } | undefined;
                upsellOutreach?: {
                    planId: string;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                } | undefined;
                hivelocity?: {
                    hivelocityProductId: number;
                    locationName: string;
                    selectedOsId: string;
                    selectedOptionIds: number[];
                } | undefined;
            };
            quoteToken: string;
            email: string;
        };
        output: {
            reference: string;
            accessCode: string;
            amount: number;
            currency: "USD" | "KES";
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
    getPaystackPaymentStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            storefrontToken: string;
            reference: string;
        };
        output: {
            status: string;
            reference: string;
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
     * Initiate an M-Pesa STK Push for a storefront checkout session.
     *
     * The payable amount is always computed server-side from the cart payload.
     */
    initiateStkPush: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            storefrontToken: string;
            phone: string;
            cart: {
                handoff?: string | undefined;
                currency?: "USD" | "KES" | undefined;
                billingCountry?: string | undefined;
                main?: {
                    serviceType?: string | undefined;
                    planId?: string | undefined;
                    productId?: string | undefined;
                    planName?: string | undefined;
                    productName?: string | undefined;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                    locationName?: string | undefined;
                    bundleDomains?: string[] | undefined;
                    transferProvider?: "kenic" | "openprovider" | undefined;
                    providerPriceAmount?: number | undefined;
                    providerPriceCurrency?: string | undefined;
                    customerPriceAmount?: number | undefined;
                    customerPriceCurrency?: string | undefined;
                } | undefined;
                transferAuthCode?: string | undefined;
                upsellDomain?: {
                    domain: string;
                    isExisting?: boolean | undefined;
                    isTransfer?: boolean | undefined;
                    provider?: "kenic" | "openprovider" | undefined;
                } | undefined;
                upsellHosting?: {
                    serviceType: "web_hosting" | "email_hosting" | "wordpress_hosting";
                    planId: string;
                    billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY";
                } | undefined;
                upsellOutreach?: {
                    planId: string;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                } | undefined;
                hivelocity?: {
                    hivelocityProductId: number;
                    locationName: string;
                    selectedOsId: string;
                    selectedOptionIds: number[];
                } | undefined;
            };
            quoteToken: string;
        };
        output: {
            checkoutRequestId: string;
            message: string;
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
     * Query STK push status via Daraja first (instant feedback), same as dashboard buy-now.
     * Falls back to DB when Daraja returns processing codes.
     */
    queryStkPush: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            storefrontToken: string;
            checkoutRequestId: string;
        };
        output: import("../payment-gateway/mpesa/query-stk-push-status").StkPushQueryResult;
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
     * Poll payment status  Daraja-first for instant terminal feedback (wrong PIN, cancelled, etc.).
     *
     * Returns { status, failureReason } for legacy callers; prefer queryStkPush for full result codes.
     */
    pollPaymentStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            storefrontToken: string;
            checkoutRequestId: string;
        };
        output: {
            status: "PROCESSING";
            failureReason: undefined;
        } | {
            status: "SUCCESS";
            failureReason: undefined;
        } | {
            status: "CANCELLED";
            failureReason: string;
        } | {
            status: "FAILED";
            failureReason: string;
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
     * Initiate Jenga hosted card checkout for storefront cart.
     * Amount is always recomputed server-side from the cart payload.
     */
    initiateJengaCheckout: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            storefrontToken: string;
            cart: {
                handoff?: string | undefined;
                currency?: "USD" | "KES" | undefined;
                billingCountry?: string | undefined;
                main?: {
                    serviceType?: string | undefined;
                    planId?: string | undefined;
                    productId?: string | undefined;
                    planName?: string | undefined;
                    productName?: string | undefined;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                    locationName?: string | undefined;
                    bundleDomains?: string[] | undefined;
                    transferProvider?: "kenic" | "openprovider" | undefined;
                    providerPriceAmount?: number | undefined;
                    providerPriceCurrency?: string | undefined;
                    customerPriceAmount?: number | undefined;
                    customerPriceCurrency?: string | undefined;
                } | undefined;
                transferAuthCode?: string | undefined;
                upsellDomain?: {
                    domain: string;
                    isExisting?: boolean | undefined;
                    isTransfer?: boolean | undefined;
                    provider?: "kenic" | "openprovider" | undefined;
                } | undefined;
                upsellHosting?: {
                    serviceType: "web_hosting" | "email_hosting" | "wordpress_hosting";
                    planId: string;
                    billingCycle: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY";
                } | undefined;
                upsellOutreach?: {
                    planId: string;
                    billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                } | undefined;
                hivelocity?: {
                    hivelocityProductId: number;
                    locationName: string;
                    selectedOsId: string;
                    selectedOptionIds: number[];
                } | undefined;
            };
            quoteToken: string;
            customer: {
                customerFirstName: string;
                customerLastName: string;
                customerEmail: string;
                customerPhone: string;
                customerAddress: string;
                customerPostalCodeZip: string;
                countryCode: string;
            };
            returnOrigin: string;
            returnPath?: string | undefined;
        };
        output: {
            orderReference: string;
            checkoutUrl: string;
            paymentData: Record<string, string>;
            message: string;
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
     * Poll Jenga payment status (DB only; updated by callback/IPN).
     */
    getJengaPaymentStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            storefrontToken: string;
            orderReference: string;
        };
        output: {
            status: "PENDING" | "PROCESSING" | "SUCCESS" | "FAILED" | "CANCELLED";
            orderReference: string;
            amount: string;
            paidAmount: string | null;
            currency: string;
            failureReason: string | undefined;
            orderIntent: {
                cart: unknown;
                planId: string | undefined;
                productId: string | undefined;
                billingCycle: string | undefined;
                primaryDomain: string | undefined;
                quoteToken: string | undefined;
            } | null;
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
