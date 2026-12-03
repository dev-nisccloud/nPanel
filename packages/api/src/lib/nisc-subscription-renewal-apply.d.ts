export declare function isTerminalSubscriptionStatus(status: string | null | undefined): boolean;
export declare function resolveRenewalBillingCycle(input: {
    serviceType: string | null;
    productName: string;
    billingCycle: string | null;
}): string;
export declare function computeRenewalExpiry(params: {
    currentExpiry: Date | null;
    billingCycle: string | null;
    serviceType: string | null;
    productName: string;
    now?: Date;
}): Date;
export declare function applyLocalSubscriptionRenewal(params: {
    subscriptionId: string;
    newExpiryDate: Date;
    billingCycle: string | null;
    renewalPrice: string | null;
    renewalCurrency: string | null;
    orderId: string | null;
    renewedBy: string | null;
}): Promise<void>;
export declare function renewalPeriodYears(billingCycle: string | null | undefined): number;
