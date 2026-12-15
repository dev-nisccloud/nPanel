/** TIS v2.0 receipt money block (tax invoice sample p.8 / credit note p.9). */
export type TisTaxBand = "A" | "B" | "C" | "D" | "E";
export type TisTaxTableRow = {
    band: TisTaxBand;
    rateLabel: string;
    rate: number;
    taxable: number;
    vat: number;
};
export type TisReceiptTotals = {
    totalBeforeDiscount: number;
    discountAwarded: number;
    subTotal: number;
    vat: number;
    total: number;
    itemCount: number;
    taxTable: TisTaxTableRow[];
};
/** Rate column text from the TIS tax table for a product tax band. */
export declare function tisTaxRateLabel(band: string | null | undefined): string | undefined;
/** Invoice line label: tax type plus the band rate, e.g. `Tax B (16%)`. */
export declare function tisTaxTypeWithRateLabel(band: string | null | undefined): string | undefined;
/** Rewrite `Tax B` → `Tax B (16%)` when the rate is not already in brackets. */
export declare function enrichInvoiceLineTaxTypeLabel(text: string | null | undefined): string;
export declare function etimsTaxBandFromLineMetadata(metadata: unknown): string | undefined;
export declare function resolveLineEtimsTaxBand(opts: {
    metadata: unknown;
    kraPayloads?: unknown[];
    index: number;
    lineCount: number;
}): string | undefined;
/** Tax band filed on a KRA sale line, only when the payload line list matches the invoice lines. */
export declare function taxTyCdFromKraPayload(raw: unknown, index: number, lineCount: number): string | undefined;
export declare const TIS_TAX_TABLE_SPEC: Array<{
    band: TisTaxBand;
    rateLabel: string;
    rate: number;
}>;
export declare function roundTisMoney(n: number): number;
/** Read A–E buckets from a KRA sales payload (what we sent or what OSCU echoed). */
export declare function taxBucketsFromKraPayload(raw: unknown): Record<TisTaxBand, {
    taxable: number;
    vat: number;
}> | null;
export declare function buildTisReceiptTotals(opts: {
    items: Array<{
        amount?: number | null;
        qty?: number | null;
    }>;
    discount?: string | number | null;
    taxRate?: string | number | null;
    taxBuckets?: Record<TisTaxBand, {
        taxable: number;
        vat: number;
    }> | null;
}): TisReceiptTotals;
export declare function formatTisMoney(n: number): string;
/** Credit-note sample: `TOTAL B-16.00%` for bands that actually have money. */
export declare function tisCreditNoteBandLines(totals: TisReceiptTotals): Array<{
    taxableLabel: string;
    taxLabel: string;
    categoryTotal: number;
    taxable: number;
    vat: number;
}>;
