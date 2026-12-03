export declare const INVOICE_PAID_RENEWAL_SOURCE = "invoice-paid-renewal";
export type InvoiceRenewalFulfillmentResult = {
    ok: true;
    skipped: true;
    reason: string;
} | {
    ok: true;
    skipped: false;
    orderId: string;
    orderNumber: string;
    status: string;
} | {
    ok: false;
    error: string;
};
export declare function fulfillPaidInvoiceRenewals(invoiceId: string, paidByUserId: string | null): Promise<InvoiceRenewalFulfillmentResult>;
