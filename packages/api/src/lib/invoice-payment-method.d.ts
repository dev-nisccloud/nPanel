export type InvoicePaymentMethod = "BANK_TRANSFER" | "MPESA" | "CHEQUE" | "CASH" | "CARD" | "OTHER";
/** Map invoice `paymentDetails` JSON to a canonical payment method enum value. */
export declare function paymentMethodFromDetails(paymentDetails: unknown): InvoicePaymentMethod | null;
/** Map payment_transaction.gateway → invoice payment method for paid checkout invoices. */
export declare function invoicePaymentMethodFromGateway(gateway: string | null | undefined): InvoicePaymentMethod | null;
export declare function kraPaymentTypeCode(method: string | null | undefined): string | null;
export declare function kraPaymentTypeLabel(method: string | null | undefined): string | null;
/** Prefer transaction method; fall back to invoice payment instructions (agency UI source). */
export declare function resolveInvoicePaymentMethod(transactionMethod: string | null | undefined, paymentDetails: unknown): InvoicePaymentMethod;
export type GatewayPaymentForInvoice = {
    id: string;
    amount: string;
    paidAmount?: string | null;
    currency: string | null;
    gateway: string | null;
    receiptNumber?: string | null;
    checkoutRequestId?: string | null;
    gatewayTransactionId?: string | null;
    status: string | null;
    notes?: string | null;
    userId?: string | null;
    processedAt?: Date | null;
    initiatedAt?: Date | null;
    createdAt?: Date | null;
    updatedAt?: Date | null;
};
export declare function invoicePaymentStatusFromGateway(status: string | null | undefined): "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
export declare function mapGatewayPaymentToInvoiceTransaction(invoiceId: string, payment: GatewayPaymentForInvoice): {
    id: string;
    invoiceId: string;
    reference: string | null;
    providerReference: string;
    status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
    method: InvoicePaymentMethod;
    amount: string;
    currency: string;
    paidAt: Date;
    notes: string | null;
    recordedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
    activityLogs: unknown[];
};
