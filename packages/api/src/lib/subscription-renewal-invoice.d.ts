export declare const SUBSCRIPTION_RENEWAL_INVOICE_SOURCE = "subscription-renewal-reminder";
export type RenewalInvoiceEnsureInput = {
    subscriptionId: string;
    teamId: string | null;
    userId: string | null;
    createdBy: string | null;
    productId: string;
    productName: string;
    serviceType: string | null;
    subscriptionName: string | null;
    primaryDomain: string | null;
    agreedPrice: string | null;
    agreedCurrency: string | null;
    billingCycle: string | null;
    periodStart: Date;
};
export type RenewalInvoiceEnsureResult = {
    ok: true;
    created: boolean;
    invoiceId: string;
    invoiceNumber: string;
    billingPeriodStart: string;
    billingPeriodEnd: string | null;
    lineName: string;
    lineDescription: string;
} | {
    ok: false;
    skipped: true;
    reasonCode: string;
    reasonMessage: string;
};
export declare function billingPeriodDateKey(d: Date): string;
/**
 * Find an existing renewal invoice for this subscription + billing date, or create one.
 * Skips when billing details, agreed price, actor, or billing cycle are incomplete.
 */
export declare function ensureSubscriptionRenewalInvoice(input: RenewalInvoiceEnsureInput): Promise<RenewalInvoiceEnsureResult>;
export declare function buildRenewalInvoicePdf(invoiceId: string): Promise<{
    buffer: Buffer;
    filename: string;
    invoiceNumber: string;
    kraSynced: boolean;
}>;
export declare function serializeRenewalInvoiceResult(result: RenewalInvoiceEnsureResult): Record<string, unknown>;
