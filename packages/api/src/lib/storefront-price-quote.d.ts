import { z } from "zod";
import type { StorefrontCartQuote, StorefrontCartQuoteInput } from "./storefront-cart-pricing";
export declare function storefrontQuoteExpiresAt(fxExpiresAt: number, now?: number): number;
declare const quotePayloadSchema: z.ZodObject<{
    v: z.ZodLiteral<1>;
    cartHash: z.ZodString;
    currency: z.ZodEnum<{
        KES: "KES";
        USD: "USD";
    }>;
    sourceCurrency: z.ZodLiteral<"KES">;
    sourceSubtotal: z.ZodNumber;
    sourceTaxAmount: z.ZodNumber;
    sourceTotal: z.ZodNumber;
    subtotal: z.ZodNumber;
    taxAmount: z.ZodNumber;
    total: z.ZodNumber;
    fxRate: z.ZodNumber;
    fxProvider: z.ZodEnum<{
        "ExchangeRate-API": "ExchangeRate-API";
        IDENTITY: "IDENTITY";
    }>;
    fxTimestamp: z.ZodNumber;
    taxPolicyId: z.ZodEnum<{
        STANDARD_VAT: "STANDARD_VAT";
        EXPORT_ZERO_RATED: "EXPORT_ZERO_RATED";
    }>;
    taxRate: z.ZodNumber;
    taxEvidenceMismatch: z.ZodBoolean;
    iat: z.ZodNumber;
    exp: z.ZodNumber;
}, z.core.$strip>;
export type StorefrontPriceQuotePayload = z.infer<typeof quotePayloadSchema>;
export declare function signStorefrontPriceQuote(cart: StorefrontCartQuoteInput, quote: StorefrontCartQuote): string;
export type VerifyStorefrontPriceQuoteResult = {
    ok: true;
    payload: StorefrontPriceQuotePayload;
} | {
    ok: false;
    reason: "invalid" | "expired" | "cart_mismatch";
};
export declare function verifyStorefrontPriceQuote(token: string, cart: StorefrontCartQuoteInput, options?: {
    allowExpired?: boolean;
}): VerifyStorefrontPriceQuoteResult;
export {};
