export type TaxEvidence = {
    billingCountry?: string | null;
    paymentCountry?: string | null;
    ipCountry?: string | null;
};
export type TaxPolicy = {
    id: "STANDARD_VAT" | "EXPORT_ZERO_RATED";
    rate: number;
    evidenceMismatch: boolean;
};
/**
 * IP is evidence only and never determines tax. Foreign zero-rating remains
 * disabled unless explicitly approved and enabled; the safe default is 16%.
 */
export declare function resolveTaxPolicy(evidence: TaxEvidence): TaxPolicy;
export declare function computeTaxTotals(subtotal: number, rate: number, currency: string): {
    subtotal: number;
    taxAmount: number;
    total: number;
};
