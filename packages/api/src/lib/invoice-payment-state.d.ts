/**
 * Canonical paid / remaining / status for an invoice.
 * Auto-created Nisc invoices were historically inserted as PAID with remaining 0
 * even when the linked payment was a partial STK amount.
 */
export declare function parseInvoiceMoney(value: string | number | null | undefined): number;
export declare function roundInvoiceMoney(value: number): number;
export declare function sumCompletedInvoicePayments(transactions: Array<{
    amount?: string | number | null;
    status?: string | null;
}>): number;
export type InvoicePaymentState = {
    paid: number;
    remaining: number;
    credit: number;
    status: string;
    fullyPaid: boolean;
    amountPaid: string;
    amountRemaining: string;
    creditBalance: string;
};
export declare function computeInvoicePaymentState(input: {
    amount?: string | number | null;
    amountPaid?: string | number | null;
    creditBalance?: string | number | null;
    status?: string | null;
    transactions?: Array<{
        amount?: string | number | null;
        status?: string | null;
    }>;
}): InvoicePaymentState;
