import { computeStorefrontCartQuote, type StorefrontBillingCycle, type StorefrontCartQuoteInput } from "./storefront-cart-pricing";
import type { StorefrontPriceQuotePayload } from "./storefront-price-quote";
export type TransferNameserverMode = "keep" | "nisc";
/** Keep the current DNS unless the same order brings website or email hosting to Nisc. */
export declare function defaultTransferNameserverMode(cart: StorefrontCartQuoteInput): TransferNameserverMode;
export type StorefrontCartOrderLine = {
    productId: string;
    productPlanId: string | null;
    billingCycle: StorefrontBillingCycle;
    primaryDomain: string | null;
    itemPrice: number;
    description: string | null;
    metadata: Record<string, unknown> | null;
};
export declare function buildStorefrontCartOrderLines(input: {
    cart: StorefrontCartQuoteInput;
    primaryDomain?: string;
    fallbackProductId?: string;
    lockedQuote?: StorefrontPriceQuotePayload;
    /** Server hostname chosen in the cart. It does not affect price, so it is not part of the quote. */
    serverHostname?: string;
    /** Nameservers for a transferred domain. Defaults via `defaultTransferNameserverMode`. */
    transferNameservers?: TransferNameserverMode;
}): Promise<{
    lines: StorefrontCartOrderLine[];
    quote: Awaited<ReturnType<typeof computeStorefrontCartQuote>> | StorefrontPriceQuotePayload;
}>;
