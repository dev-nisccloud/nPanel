import type { NiscOrderItemForInvoice } from "../schemas/nisc-order-invoice";
export type InvoiceLineItemAction = "Transfer" | "Registration" | "Renewal" | "Upgrade" | "Subscription";
export type NiscOrderInvoiceLineItemCopy = {
    name: string;
    description: string;
};
export declare function addBillingCycleToDate(start: Date, billingCycle: string | null | undefined): Date | null;
export declare function resolveInvoiceLineItemAction(description: string | null | undefined, serviceType?: string | null, options?: {
    subscriptionBased?: boolean;
}): InvoiceLineItemAction;
export declare function isDomainOrderItem(item: Pick<NiscOrderItemForInvoice, "description" | "primaryDomain"> & {
    product?: {
        serviceType?: string | null;
    };
}): boolean;
export declare function isEmailMarketingOrderItem(item: {
    product?: {
        serviceType?: string | null;
        name?: string;
    };
}): boolean;
export declare function isHostingOrderItem(item: {
    product?: {
        serviceType?: string | null;
        name?: string;
    };
}): boolean;
export declare function resolveEmailMarketingServiceLabel(serviceType: string | null | undefined, productName: string): string;
export declare function resolveHostingServiceLabel(serviceType: string | null | undefined, productName: string): string;
export declare function formatInvoiceSubscriptionPeriod(subscriptionStart: Date, billingCycle: string | null | undefined, action?: InvoiceLineItemAction): string;
/** Renewal cron line copy: `{product name} - {subscription name}` plus renewal period dates. */
export declare function buildRenewalReminderInvoiceLineCopy(input: {
    productName: string;
    subscriptionName?: string | null;
    periodStart: Date;
    billingCycle: string | null | undefined;
}): NiscOrderInvoiceLineItemCopy;
/**
 * Builds invoice line `name` (main line) and `description` (subscription period) for one order item.
 */
export declare function buildNiscOrderInvoiceLineItemCopy(item: Omit<NiscOrderItemForInvoice, "productId" | "metadata"> & {
    productId?: string | null;
    metadata?: unknown;
    product: {
        name: string;
        serviceType?: string | null;
    };
}, subscriptionStart: Date): NiscOrderInvoiceLineItemCopy;
/** PDF / preview line text: title and subscription on separate lines for wrapping. */
export declare function formatInvoiceLineItemForPdf(name: string, description?: string | null): string;
/**
 * Display-time cleanup for stored invoice period copy:
 * 4-digit years, and "Renewal" when the invoice is a subscription renewal.
 */
export declare function normalizeStoredInvoicePeriodDescription(description: string | null | undefined, context?: {
    invoiceSource?: string | null;
    lineSource?: string | null;
}): string | null;
