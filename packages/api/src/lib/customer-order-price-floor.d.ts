/**
 * Server-side price floor for customer checkouts in nPanel.
 *
 * nPanel's buy-now dialogs send line prices from the browser. Before an order is created from a
 * payment, every line a customer sends is compared with the catalogue (plan price, live domain
 * price, Hivelocity base price or the subscription's agreed renewal price). The order is rejected
 * when the browser total is below the catalogue total. Lines that have no catalogue price (custom
 * services, server upgrades) are reported as unchecked so staff can review them in logs.
 */
type FloorItem = {
    productId: string;
    productPlanId?: string | null;
    billingCycle?: string;
    primaryDomain?: string;
    description?: string;
    itemSubtotal: string;
    itemPrice: string;
    metadata?: Record<string, unknown> | null;
};
export type PriceFloorResult = {
    clientSubtotal: number;
    floorSubtotal: number;
    unchecked: string[];
};
/** Throws BAD_REQUEST when the browser-sent subtotal is below the catalogue floor. */
export declare function assertCustomerOrderMeetsPriceFloor(items: FloorItem[], context: {
    userId: string;
    checkoutRequestId?: string;
    beforePayment?: boolean;
}): Promise<PriceFloorResult>;
export {};
