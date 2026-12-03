import { z } from "zod";
export declare class PaystackError extends Error {
    readonly retryable: boolean;
    constructor(message: string, retryable?: boolean);
}
declare const initializeResponseSchema: z.ZodObject<{
    authorization_url: z.ZodString;
    access_code: z.ZodString;
    reference: z.ZodString;
}, z.core.$strip>;
declare const verifyResponseSchema: z.ZodObject<{
    status: z.ZodString;
    reference: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodString;
    paid_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    channel: z.ZodOptional<z.ZodString>;
    gateway_response: z.ZodOptional<z.ZodString>;
    customer: z.ZodOptional<z.ZodObject<{
        email: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    authorization: z.ZodOptional<z.ZodObject<{
        country_code: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type PaystackVerification = z.infer<typeof verifyResponseSchema>;
export declare function initializePaystackTransaction(input: {
    email: string;
    amountMinor: number;
    currency: "KES" | "USD";
    reference: string;
    transactionId: string;
}): Promise<z.infer<typeof initializeResponseSchema>>;
export declare function verifyPaystackTransaction(reference: string): Promise<PaystackVerification>;
export declare function assertPaystackCurrencyEnabled(currency: "KES" | "USD"): void;
export {};
