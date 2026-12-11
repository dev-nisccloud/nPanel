/**
 * Order details saved on a payment_transaction at the moment payment starts.
 *
 * The browser sends the cart once, before any money moves. The server checks it against the
 * catalogue, charges its own total, and keeps the lines on the payment. After that:
 *  - createFromPayment uses the stored lines (not whatever the browser sends later), so a changed
 *    catalogue price or a closed tab cannot strand a paid order;
 *  - staff can finish any paid-but-unmatched order from the Unmatched payments list.
 *
 * Card (Jenga) payments already stored the same shape; M-Pesa now does too.
 */
import type { z } from "zod";
import { type CreateFromPaymentInput } from "../routers/nisc-service-orders-schemas";
export declare const storedOrderIntentSchema: z.ZodObject<{
    teamId: z.ZodOptional<z.ZodString>;
    currency: z.ZodDefault<z.ZodString>;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        productPlanId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        billingCycle: z.ZodOptional<z.ZodEnum<{
            MONTHLY: "MONTHLY";
            YEARLY: "YEARLY";
            BIENNIALLY: "BIENNIALLY";
            TRIENNIALLY: "TRIENNIALLY";
            QUADRENNIALLY: "QUADRENNIALLY";
            CUSTOM: "CUSTOM";
            ONE_TIME: "ONE_TIME";
        }>>;
        primaryDomain: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        itemPrice: z.ZodString;
        itemSubtotal: z.ZodString;
        domainSubscriptionId: z.ZodOptional<z.ZodString>;
        metadata: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    }, z.core.$strip>>;
    billedForUserId: z.ZodOptional<z.ZodString>;
    skipInvoice: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export type StoredOrderIntent = z.infer<typeof storedOrderIntentSchema>;
/** The order intent saved on a payment, or null when none (or an unreadable one) was stored. */
export declare function readStoredOrderIntent(metadata: unknown): StoredOrderIntent | null;
/** Ex-VAT subtotal of the stored lines. */
export declare function storedOrderSubtotalExVat(items: CreateFromPaymentInput["items"]): number;
export type UnmatchedResolution = {
    action: "COMPLETED" | "REFUND_NEEDED" | "DISMISSED";
    by: string;
    at: string;
    note?: string;
};
export declare function readUnmatchedResolution(metadata: unknown): UnmatchedResolution | null;
