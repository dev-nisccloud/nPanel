export type ApplyGatewayInvoicePaymentResult = {
    ok: true;
    skipped: true;
    reason: string;
} | {
    ok: true;
    skipped: false;
    invoiceId: string;
    nowPaidInFull: boolean;
} | {
    ok: false;
    error: string;
};
export declare function invoiceIdFromPaymentMetadata(metadata: unknown): string | null;
export declare function applySuccessfulPaymentToInvoice(paymentTransactionId: string): Promise<ApplyGatewayInvoicePaymentResult>;
export declare function applySuccessfulPaymentToInvoiceSafe(paymentTransactionId: string): Promise<void>;
