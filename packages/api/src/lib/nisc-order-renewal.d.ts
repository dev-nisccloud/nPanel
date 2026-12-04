export declare const NISC_ORDER_RENEWAL_DESCRIPTION = "renewal";
export declare function isRenewalOrderItem(item: {
    description: string | null;
    metadata: unknown;
}): boolean;
export declare function processNiscOrderRenewalItem(params: {
    order: {
        id: string;
        createdBy: string | null;
        currency: string;
    };
    item: {
        id: string;
        productId: string;
        billingCycle: string | null;
        itemPrice: string;
        description: string | null;
        metadata: unknown;
        product: {
            name: string;
            serviceType: string;
        };
    };
    serviceType: string;
}): Promise<{
    subscriptionId: string;
    rawResponse: unknown;
}>;
