export type EtimsReceiptUrlSource = {
    kraStatus?: string | null;
    kraVerificationUrl?: string | null;
    kraQrCode?: string | null;
    kraSignature?: string | null;
    kraSyncResponse?: unknown;
    kraSyncPayload?: unknown;
    fromDetails?: unknown;
};
export type EtimsReceiptUrlOpts = {
    isSandbox?: boolean;
    tin?: string | null;
    bhfId?: string | null;
};
export type EtimsReceiptIdentity = {
    tin: string;
    bhfId: string;
    rcptSign: string;
    isSandbox?: boolean;
};
/** True when the value is a KRA public receipt URL (Receipt or the spec typo Recept). */
export declare function isEtimsReceiptVerifyUrl(url: string | null | undefined): boolean;
/**
 * KRA public receipt verification URL.
 * Live receipts use `?Data=` plus PIN + branch + receipt signature, no separators.
 * Example: `...?Data=P052377334H00LAY45GBO54KOEF4U`
 */
export declare function buildEtimsReceiptVerifyUrl(params: {
    tin: string;
    bhfId: string;
    rcptSign: string;
    isSandbox?: boolean;
}): string | null;
/** Read PIN / branch / signature / environment from a stored KRA receipt URL or bare `Data` payload. */
export declare function parseEtimsReceiptVerifyUrl(url: string | null | undefined): EtimsReceiptIdentity | null;
/** Canonical KRA receipt URL: correct path, `Data=` query, production vs sandbox host. */
export declare function normalizeEtimsReceiptVerifyUrl(url: string | null | undefined): string | null;
export declare function resolveIssuingTaxpayerPin(invoice: EtimsReceiptUrlSource): string | null;
export declare function extractOscuIdentityForReceiptUrl(invoice: EtimsReceiptUrlSource, opts?: EtimsReceiptUrlOpts): {
    tin: string;
    bhfId: string;
    rcptSign: string;
} | null;
/**
 * Invoice / credit-note QR payload. Always the same KRA receipt URL the
 * "Verify on KRA Portal" button opens:
 * `https://etims.kra.go.ke/common/link/etims/receipt/indexEtimsReceiptData?Data={PIN}{BHF}{rcptSign}`
 * (sandbox host `etims-sbx` when the device is sandbox). Payment QRs are ignored.
 */
export declare function resolveInvoiceEtimsVerificationUrl(invoice: EtimsReceiptUrlSource, opts?: EtimsReceiptUrlOpts): string | undefined;
export declare function extractRcptSignFromKraResponse(data: unknown): string | null;
/** Interpret a KRA SCU stamp as Africa/Nairobi (`+03:00`), including spaced lookup form. */
export declare function parseKraSdcDateTime(value: string | Date | null | undefined): Date | null;
export declare function kraSdcDateTimeToCompact(value: string | Date | null | undefined): string | null;
