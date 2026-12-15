/** Print helpers for the TIS OSCU/VSCU receipt footer (spec v2.0 §6.23). */
export type KraSdcStampParts = {
    y: string;
    m: string;
    d: string;
    hh: string;
    mm: string;
    ss: string;
};
/**
 * Read a KRA control-unit stamp without going through `Date` (no timezone shift).
 * Accepts `yyyyMMddHHmmss` and KRA lookup form `yyyy-MM-dd HH:mm:ss[.S]`.
 */
export declare function parseKraSdcStamp(value: string | Date | null | undefined): KraSdcStampParts | null;
export declare function kraSdcStampToCompact(parts: KraSdcStampParts): string;
export declare function dashEvery4(value: string | null | undefined): string | null;
export declare function kraReceiptLabel(opts: {
    isCreditNote?: boolean;
    salesTyCd?: string | null;
}): string;
export declare function isKraCopySalesType(salesTyCd?: string | null): boolean;
/** COPY receipt labels are CS (copy sale) and CC (copy credit note). NC is a normal credit note. */
export declare function isKraCopyReceiptLabel(label?: string | null): boolean;
export declare function buildCuInvoiceNo(opts: {
    sdcId?: string | null;
    curRcptNo?: string | null;
    receiptLabel?: string | null;
}): string | null;
export declare function buildReceiptCounter(opts: {
    curRcptNo?: string | null;
    totRcptNo?: string | null;
    receiptLabel?: string | null;
}): string | null;
export declare function tisDocumentTitle(opts: {
    isCreditNote?: boolean;
    salesTyCd?: string | null;
    signed?: boolean;
}): string;
/** Split a KRA SCU stamp into spec print date `dd/mm/yyyy` and time `hh:mm:ss` (digits as returned). */
export declare function formatScuDateTimeParts(value: string | Date | null | undefined): {
    date: string;
    time: string;
} | null;
/** Same as SCU: print the KRA stamp as-is. Do not convert through local timezone. */
export declare function formatTisDateTimeParts(value: string | Date | null | undefined): {
    date: string;
    time: string;
} | null;
/** Full `dd/mm/yyyy hh:mm:ss` from the KRA stamp. */
export declare function formatKraSdcDateTimeFull(value: string | Date | null | undefined): string | null;
export declare function extractSdcIdFromKraBody(raw: unknown): string | null;
