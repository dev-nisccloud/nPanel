/**
 * Subscription renewal pricing with billing cycle conversion.
 * agreedPrice is tied to the current billing cycle. When renewing with a
 * different cycle, we normalize to yearly equivalent then recalculate.
 */
export type RenewalBillingCycle = "MONTHLY" | "YEARLY" | "BIENNIALLY" | "TRIENNIALLY" | "QUADRENNIALLY";
/**
 * Normalize any agreed price to its yearly equivalent.
 * Example: MONTHLY 1,200 → 1,200 * 12 = 14,400 yearly
 * Example: BIENNIALLY 24,000 → 24,000 / 2 = 12,000 yearly
 */
export declare function normalizeToYearlyPrice(agreedPrice: string | null, currentCycle: string | null): number;
/**
 * Calculate renewal price for a new billing cycle based on current agreed price.
 * Preserves the pricing ratio when changing cycles.
 */
export declare function calculateRenewalPrice(currentAgreedPrice: string | null, currentCycle: string | null, targetCycle: string | null): string;
/**
 * Get available billing cycles for renewal based on service type.
 * Domains: YEARLY, BIENNIALLY, TRIENNIALLY
 * Hosting: MONTHLY, YEARLY, BIENNIALLY
 */
export declare function getAvailableRenewalCycles(serviceType: string | null, isDomain: boolean): RenewalBillingCycle[];
/**
 * Check if a subscription is renewable.
 * Excludes ONE_TIME and terminal statuses.
 */
export declare function isSubscriptionRenewable(subscription: {
    status: string;
    billingCycle: string | null;
    expiryDate: Date | null;
}): boolean;
/**
 * Determine if service is a domain based on service type or product name.
 */
export declare function isDomainService(serviceType: string | null, productName: string | null): boolean;
/**
 * Calculate next expiry date from today with new billing cycle.
 */
export declare function calculateNextExpiryFromToday(billingCycle: string | null): Date;
/**
 * Format billing cycle for display.
 */
export declare function formatBillingCycleLabel(cycle: string | null): string;
