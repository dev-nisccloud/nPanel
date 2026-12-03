export declare const NISC_ORDER_UPGRADE_DESCRIPTION = "upgrade";
export declare function isUpgradeOrderItem(item: {
    description: string | null;
    metadata: unknown;
}): boolean;
export declare function processNiscOrderUpgradeItem(params: {
    order: {
        id: string;
        userId: string | null;
        teamId: string | null;
        createdBy: string | null;
        currency: string;
    };
    item: {
        id: string;
        productId: string;
        productPlanId: string | null;
        billingCycle: string | null;
        itemPrice: string;
        itemSubtotal: string;
        description: string | null;
        metadata: unknown;
        primaryDomain: string | null;
        product: {
            name: string;
            serviceType: string;
        };
        productPlan: {
            name: string;
            pricingModel: string;
            price: string | null;
            currency: string | null;
            cost: string | null;
            costCurrency: string | null;
            commissionRate: unknown;
            commissionBase: string | null;
            hostingType: string | null;
            pleskServicePlanId: string | null;
            billingCycle: string | null;
        } | null;
    };
    serviceType: string;
}): Promise<{
    subscriptionId: string;
    pleskSwitched: boolean;
    rawResponse?: unknown;
}>;
