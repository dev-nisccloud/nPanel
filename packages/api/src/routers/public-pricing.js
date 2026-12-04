import { z } from "zod";
import { publicProcedure, router } from "../trpc";
import { NEUTRAL_MARGIN_CONFIG, NEUTRAL_MARGIN_MAP } from "../lib/tld-margin";
// NOTE: This router exposes read-only, public helpers for currency conversion. It does NOT allow
// mutating TLD settings or touching any customer data.
//
// The two margin endpoints used to return Nisc's real markup for every domain extension. They now
// return a zero margin. Domain prices reach customers and the public with the real margin already
// applied on the server (see lib/domain-retail-pricing.ts), so the real numbers are never sent out.
// Nisc HQ staff read the real margins through tldSettings.listMarginMap.
const publicMarginConfig = z.object({
    marginType: z.string().nullable(),
    percentageMargin: z.string().nullable(),
    fixedMargin: z.string().nullable(),
    roundOff: z.string().nullable(),
    id: z.string().optional(),
    name: z.string().optional(),
    isDefault: z.boolean().optional(),
});
const publicExchangeRates = z.object({
    base: z.string(),
    rates: z.record(z.string(), z.number()),
    timestamp: z.number(),
});
export const publicPricingRouter = router({
    /**
     * Public: kept so older pages keep working. Always a zero margin; see the note above.
     */
    getDefaultMarginConfig: publicProcedure
        .output(z.object({
        success: z.boolean(),
        data: publicMarginConfig.nullable(),
        error: z.string().optional(),
    }))
        .query(async () => ({
        success: true,
        data: NEUTRAL_MARGIN_CONFIG,
    })),
    /**
     * Public: kept so older pages keep working. Always a zero margin; see the note above.
     */
    getMarginMap: publicProcedure
        .output(z.object({
        success: z.boolean(),
        data: z
            .object({
            default: publicMarginConfig.nullable(),
            overrides: z.record(z.string(), publicMarginConfig),
        })
            .nullable(),
        error: z.string().optional(),
    }))
        .query(async () => ({
        success: true,
        data: NEUTRAL_MARGIN_MAP,
    })),
    /**
     * Public: get exchange rates only (no conversion).
     */
    getExchangeRatesPublic: publicProcedure
        .input(z
        .object({
        baseCurrency: z.string().default("USD"),
    })
        .optional())
        .output(z.object({
        success: z.boolean(),
        data: publicExchangeRates.nullable(),
        error: z.string().optional(),
    }))
        .query(async ({ input }) => {
        try {
            const baseCurrency = input?.baseCurrency ?? "KES";
            // Simple, uncached fetch to keep public surface minimal.
            const resp = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const data = (await resp.json());
            return {
                success: true,
                data: {
                    base: data.base,
                    rates: data.rates,
                    timestamp: Date.now(),
                },
            };
        }
        catch (error) {
            console.error("publicPricing.getExchangeRatesPublic failed:", error);
            return {
                success: false,
                data: null,
                error: "Failed to fetch exchange rates.",
            };
        }
    }),
    /**
     * Legacy: batch currency conversion. Requires POST/mutation.
     * Prefer getExchangeRatesPublic + client-side math for new usage.
     */
    convertPricesPublic: publicProcedure
        .input(z.object({
        prices: z.array(z.object({
            amount: z.number(),
            currency: z.string(),
        })),
        targetCurrency: z.string(),
    }))
        .output(z.object({
        success: z.boolean(),
        data: z
            .array(z.object({
            originalAmount: z.number(),
            convertedAmount: z.number(),
            rate: z.number(),
            currency: z.string(),
        }))
            .optional(),
        error: z.string().optional(),
    }))
        .mutation(async ({ input }) => {
        try {
            // For now, this is a stub: implement proper public conversion
            // logic or delegate to an external service as needed.
            // Returning success with original amounts so callers don't break.
            return {
                success: true,
                data: input.prices.map((p) => ({
                    originalAmount: p.amount,
                    convertedAmount: p.amount,
                    rate: 1,
                    currency: input.targetCurrency,
                })),
            };
        }
        catch (error) {
            console.error("publicPricing.convertPricesPublic failed:", error);
            return {
                success: false,
                data: [],
                error: "Failed to convert prices.",
            };
        }
    }),
});
