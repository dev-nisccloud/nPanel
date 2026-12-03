/**
 * Storefront router  public landing page checkout.
 *
 * This namespace is ISOLATED from all dashboard routers by design.
 * Every procedure here is either:
 *   • publicProcedure   (no session required)
 *   • token-gated       (requires a valid storefrontToken issued at registration
 *                        or via session-backed issueCheckoutToken)
 *   • optional-session  (checkoutIdentity / issueCheckoutToken only; LANDING_PAGE_ORIGINS gated)
 *
 * No dashboard protectedProcedure is ever used here.
 * No role other than "CUSTOMER" can be created through this router.
 * Any security incident in this namespace is immediately identifiable
 * because it will never touch ordersRouter, invoicingRouter, teamsRouter, etc.
 */
export declare const storefrontRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Email check + new customer registration. */
    auth: import("@trpc/server").TRPCBuiltRouter<{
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
        sendEmailCode: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                captchaToken?: string | undefined;
            };
            output: {
                sent: true;
                expiresInMinutes: number;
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
        verifyEmailCode: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                email: string;
                code: string;
            };
            output: {
                emailProof: string;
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
        checkoutIdentity: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                authenticated: false;
            } | {
                authenticated: true;
                user: {
                    id: string;
                    name: string;
                    email: string;
                };
                profile: {
                    complete: boolean;
                    missing: ("phone" | "city" | "firstName" | "lastName" | "country" | "postalCode" | "address")[];
                    prefill: {
                        firstName: string;
                        lastName: string;
                        phone: string;
                        address: string;
                        city: string;
                        state: string;
                        country: string;
                        postalCode: string;
                    };
                };
                teams: {
                    id: string;
                    name: string;
                    slug: string;
                    role: "MEMBER" | "OWNER" | "ADMIN" | "VIEWER";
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
        displayCurrencyPreference: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                authenticated: false;
                currency: null;
            } | {
                authenticated: true;
                currency: "USD" | "KES" | null;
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
        updateDisplayCurrencyPreference: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                currency: "USD" | "KES";
            };
            output: {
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
        completeProfile: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                firstName: string;
                lastName: string;
                phone: string;
                address: string;
                city: string;
                country: string;
                postalCode: string;
                state?: string | undefined;
            };
            output: {
                complete: boolean;
                missing: ("phone" | "city" | "firstName" | "lastName" | "country" | "postalCode" | "address")[];
                displayName: string;
                prefill: {
                    firstName: string;
                    lastName: string;
                    phone: string;
                    address: string;
                    city: string;
                    state: string;
                    country: string;
                    postalCode: string;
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
        createOrganization: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
            };
            output: {
                id: `${string}-${string}-${string}-${string}-${string}`;
                name: string;
                slug: string;
                role: "OWNER";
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
        issueCheckoutToken: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                teamId: string;
            };
            output: {
                storefrontToken: string;
                teamSlug: string;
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
        register: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                firstName: string;
                lastName: string;
                email: string;
                phone: string;
                companyName: string;
                password: string;
                emailProof: string;
                acceptedTermsAndConditions: boolean;
                planName?: string | undefined;
            };
            output: {
                storefrontToken: string;
                teamSlug: string;
                displayName: string;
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
    /** Authoritative cart pricing (never trust URL amounts). */
    cart: import("@trpc/server").TRPCBuiltRouter<{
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
        createHandoff: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                serviceType: string;
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                productId?: string | undefined;
                locationName?: string | undefined;
                productName?: string | undefined;
                providerPriceAmount?: number | undefined;
                providerPriceCurrency?: string | undefined;
                customerPriceAmount?: number | undefined;
                customerPriceCurrency?: string | undefined;
                planName?: string | undefined;
                planId?: string | undefined;
                bundleDomains?: string[] | undefined;
                transferProvider?: "kenic" | "openprovider" | undefined;
            };
            output: {
                handoff: string;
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
        quote: import("@trpc/server").TRPCQueryProcedure<{
            input: {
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
            output: {
                quoteToken: string;
                quoteExpiresAt: number;
                currency: "KES" | "USD";
                sourceCurrency: "KES";
                sourceSubtotal: number;
                sourceTaxAmount: number;
                sourceTotal: number;
                fxRate: number;
                fxProvider: import("../../lib/fx-rates").FxRateSnapshot["provider"];
                fxTimestamp: number;
                fxExpiresAt: number;
                taxPolicyId: "STANDARD_VAT" | "EXPORT_ZERO_RATED";
                taxRate: number;
                taxEvidenceMismatch: boolean;
                monthlyPrice: number;
                yearlyPrice: number;
                planName: string;
                productName: string;
                serviceType: string;
                planId?: string;
                productId?: string;
                locationName?: string;
                billingCycle: import("../../lib/storefront-cart-pricing").StorefrontBillingCycle;
                subtotal: number;
                taxAmount: number;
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
    /** M-Pesa STK Push initiation + payment status polling. */
    payment: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Order creation + handoff to order processor after confirmed payment. */
    orders: import("@trpc/server").TRPCBuiltRouter<{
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
        createFromPayment: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                storefrontToken: string;
                checkoutRequestId: string;
                productId: string;
                quoteToken: string;
                planId?: string | undefined;
                billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
                primaryDomain?: string | undefined;
                cart?: {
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
                } | undefined;
                serverHostname?: string | undefined;
                transferNameservers?: "nisc" | "keep" | undefined;
            };
            output: {
                orderId: string;
                orderNumber: string;
                teamSlug: string;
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
    /** Public website forms → CRM contact, company, and Website Leads deal. */
    leads: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Trusted country hint for initial display currency only. */
    location: import("@trpc/server").TRPCBuiltRouter<{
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
        detect: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                countryCode: string | null;
                currency: import("@npanel/location").StorefrontCurrency;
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
        displayFx: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                currency: "USD" | "KES";
            };
            output: {
                rate: number;
                retrievedAt: number;
                expiresAt: number;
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
