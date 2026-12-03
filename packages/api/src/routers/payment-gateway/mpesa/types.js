import { z } from "zod";
import { createFromPaymentInputSchema } from "../../nisc-service-orders-schemas";
/**
 * STK Push request parameters
 */
export const StkPushRequestSchema = z.object({
    phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
    amount: z.number().positive("Amount must be positive").min(1, "Amount must be at least 1"),
    accountReference: z
        .string()
        .min(1, "Account reference is required")
        .max(12, "Account reference must be at most 12 characters")
        .regex(/^[a-zA-Z0-9]+$/, "Account reference must be alphanumeric only"), // Max 12 chars, alphanumeric
    transactionDesc: z
        .string()
        .max(13, "Transaction description must be at most 13 characters")
        .optional(), // Max 13 chars
    callbackUrl: z.string().url("Invalid callback URL").optional(),
    teamId: z.string().optional(), // Optional team ID for team payments
    /** Tax-inclusive checkout total; used to reject underpayment (and allow agency overpay). */
    checkoutTotalIncVat: z.number().positive().optional(),
    /** For agency users creating payment for a customer - transaction will be created for this user instead of the initiating agency user */
    billedForUserId: z.string().optional(),
    /** When set, a successful payment is applied to this invoice instead of creating a new order. */
    invoiceId: z.string().optional(),
    /**
     * The cart being paid for. Customers must send it (unless paying an invoice): the server checks
     * it against the catalogue, charges its own total and keeps it on the payment so the order can
     * be completed even if the browser closes.
     */
    orderIntent: z
        .object({
        items: createFromPaymentInputSchema.shape.items,
        currency: z.string().default("KES"),
        skipInvoice: z.boolean().optional(),
    })
        .optional(),
});
/**
 * STK Push Query request parameters
 */
export const StkPushQueryRequestSchema = z.object({
    checkoutRequestId: z.string().min(1, "Checkout Request ID is required"),
});
/**
 * M-Pesa callback payload (STK Push result)
 *
 * M-Pesa sends callbacks in this structure:
 * {
 *   Body: {
 *     stkCallback: {
 *       MerchantRequestID: string,
 *       CheckoutRequestID: string,
 *       ResultCode: number,
 *       ResultDesc: string,
 *       CallbackMetadata?: {
 *         Item: Array<{ Name: string, Value: string | number }>
 *       }
 *     }
 *   }
 * }
 */
export const MpesaCallbackSchema = z.object({
    Body: z.object({
        stkCallback: z.object({
            MerchantRequestID: z.string(),
            CheckoutRequestID: z.string(),
            ResultCode: z.union([z.number(), z.string()]).transform((val) => {
                // Handle both string and number ResultCode
                return typeof val === "string" ? parseInt(val, 10) : val;
            }),
            ResultDesc: z.string(),
            CallbackMetadata: z
                .object({
                Item: z.array(z.object({
                    Name: z.string(),
                    Value: z.union([z.string(), z.number()]).optional(), // Value is optional (e.g., Balance may not have value)
                })),
            })
                .optional()
                .nullable(),
        }),
    }),
});
