import { storefrontCartQuoteRequestSchema } from "../../lib/storefront-cart-resolve";
export declare const storefrontCartRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /** Issue a signed handoff token for buy-now navigation (?h=…). */
    createHandoff: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            serviceType: string;
            productId?: string | undefined;
            billingCycle?: "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY" | undefined;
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
    /** Resolve authoritative pricing (domains re-checked via KENIC/OpenProvider). */
    quote: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            handoff?: string | undefined;
            currency?: "KES" | "USD" | undefined;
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
export { storefrontCartQuoteRequestSchema as quoteRequestSchema };
