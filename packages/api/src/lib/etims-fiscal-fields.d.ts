import type { CreditNoteDetail, InvoiceDetail } from "../routers/invoicing/schemas";
import type { InvoiceKraStatus } from "./invoice-kra-status";
export type EtimsFiscalFields = {
    rcptSign?: string | null;
    intrlData?: string | null;
    curRcptNo?: string | null;
    totRcptNo?: string | null;
    sdcDateTime?: string | null;
    /** Human-readable control unit date-time for the PDF footer. */
    sdcDateTimeDisplay?: string | null;
    verificationUrl?: string | null;
    sdcId?: string | null;
    receiptLabel?: string | null;
    cuInvoiceNo?: string | null;
    /** `curRcptNo/totRcptNo` plus the receipt label, e.g. `1/1 NS`. */
    receiptCounter?: string | null;
    intrlDataDashed?: string | null;
    rcptSignDashed?: string | null;
    scuDate?: string | null;
    scuTime?: string | null;
    tisReceiptNumber?: string | null;
    tisDate?: string | null;
    tisTime?: string | null;
    originalCuInvoiceNo?: string | null;
    itemCount?: number | null;
    /** OSCU sales type: N normal, C copy, P proforma, T training. */
    salesTyCd?: string | null;
};
export type EtimsFiscalExtractExtras = {
    isCreditNote?: boolean;
    tisReceiptNumber?: string | null;
    tisIssuedAt?: string | Date | null;
    originalCuInvoiceNo?: string | null;
    itemCount?: number | null;
    sdcId?: string | null;
    /** OSCU identity for the QR / verify URL (same values as "Verify on KRA Portal"). */
    tin?: string | null;
    bhfId?: string | null;
    isSandbox?: boolean;
    /** OSCU `salesTyCd` (N/C/P/T). Copy receipts are `C`. */
    salesTyCd?: string | null;
};
/** Format KRA stamp for display: `dd/mm/yyyy hh:mm:ss` using returned digits. */
export declare function formatKraSdcDateTimeDisplay(value: string | Date | null | undefined): string | null;
export type ManualScuParts = {
    sdcId?: string | null;
    sdcDate?: string | Date | null;
    sdcTime?: string | null;
    sdcDateTime?: string | null;
    curRcptNo?: string | null;
    totRcptNo?: string | null;
    intrlData?: string | null;
    rcptSign?: string | null;
    verificationUrl?: string | null;
    tin?: string | null;
    bhfId?: string | null;
    isSandbox?: boolean;
};
/** Combine a calendar date + clock into KRA `yyyyMMddHHmmss`. */
export declare function combineScuDateTime(date?: string | Date | null, time?: string | null): string | null;
export declare function hasManualScuInput(parts: ManualScuParts | null | undefined): boolean;
export declare function salesTyCdFromKraPayload(...payloads: unknown[]): string | null;
export declare function emptyEtimsFiscalFields(extras?: EtimsFiscalExtractExtras): EtimsFiscalFields;
/** Build SCU/TIS print fields from typed manual entry (backdated invoices). */
export declare function buildEtimsFiscalFieldsFromManual(parts: ManualScuParts, extras?: EtimsFiscalExtractExtras): EtimsFiscalFields;
export declare function buildKraPersistFieldsFromManual(parts: ManualScuParts): {
    kraSignature: string | null;
    kraReceiptNumber: string | null;
    kraVerificationUrl: string | null;
    kraQrCode: string | null;
    kraVerifiedDate: Date | null;
    kraStatus?: InvoiceKraStatus;
    kraSyncResponse: Record<string, string | null>;
} | null;
/**
 * KRA eTIMS receipt fields for printing. Always returns a TIS/SCU block;
 * SCU values are null when they were not captured yet (preview / backdated).
 */
export declare function extractEtimsFiscalFieldsFromInvoice(invoice: Pick<InvoiceDetail, "kraStatus" | "kraSignature" | "kraReceiptNumber" | "kraVerificationUrl" | "kraQrCode" | "kraSyncResponse" | "kraVerifiedDate"> & {
    kraSyncPayload?: unknown;
    fromDetails?: unknown;
    invoiceNumber?: string | null;
    issueDate?: string | Date | null;
    lineItems?: unknown[] | null;
    etimsFiscal?: {
        sdcId?: string | null;
    } | null;
}, extras?: EtimsFiscalExtractExtras): EtimsFiscalFields;
/** Fill dashed CU/TIS print fields when a stored fiscal payload is missing them. */
export declare function ensureEtimsPrintFields(fields: Partial<EtimsFiscalFields> | null | undefined, extras?: EtimsFiscalExtractExtras): EtimsFiscalFields;
/** KRA fiscal footer fields for credit notes (same shape as invoices). */
export declare function extractEtimsFiscalFieldsFromCreditNote(creditNote: Pick<CreditNoteDetail, "kraStatus" | "kraSignature" | "kraReceiptNumber" | "kraVerificationUrl" | "kraQrCode" | "kraSyncResponse" | "kraVerifiedDate"> & {
    kraSyncPayload?: unknown;
    fromDetails?: unknown;
    creditNumber?: string | null;
    issuedAt?: string | Date | null;
    lineItems?: unknown[] | null;
    originalCuInvoiceNo?: string | null;
    etimsFiscal?: {
        sdcId?: string | null;
    } | null;
}, extras?: EtimsFiscalExtractExtras): EtimsFiscalFields;
export type EtimsFiscalFooterField = {
    label: string;
    value: string;
};
/** Fiscal footer fields in display order (labels rendered bold with a colon). */
export declare function getEtimsFiscalFooterFields(fields: Pick<EtimsFiscalFields, "sdcDateTime" | "sdcDateTimeDisplay" | "intrlData" | "rcptSign"> & Partial<Pick<EtimsFiscalFields, "intrlDataDashed" | "rcptSignDashed">>): EtimsFiscalFooterField[];
/** @deprecated Use {@link getEtimsFiscalFooterFields} for styled rendering. */
export declare function formatEtimsFiscalFooterPrimaryLine(fields: Pick<EtimsFiscalFields, "sdcDateTime" | "sdcDateTimeDisplay" | "intrlData" | "rcptSign">): string;
