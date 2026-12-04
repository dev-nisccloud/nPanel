export type StorefrontOrderCompletionResult = {
    completed: true;
    orderId: string;
    orderNumber: string;
} | {
    completed: false;
    reason: string;
};
/**
 * Complete a storefront order from verified payment metadata. This removes the
 * browser from the authoritative completion path while reusing the same
 * idempotent order procedure and provisioning handoff.
 */
export declare function completeStorefrontOrderFromVerifiedPayment(params: {
    checkoutRequestId: string;
    userId: string;
    teamId: string | null;
    metadata: unknown;
}): Promise<StorefrontOrderCompletionResult>;
