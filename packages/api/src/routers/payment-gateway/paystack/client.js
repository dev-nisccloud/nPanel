import { z } from "zod";
const PAYSTACK_API = "https://api.paystack.co";
export class PaystackError extends Error {
    retryable;
    constructor(message, retryable = false) {
        super(message);
        this.retryable = retryable;
        this.name = "PaystackError";
    }
}
function secretKey() {
    const key = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!key)
        throw new PaystackError("Paystack is not configured");
    return key;
}
async function paystackRequest(path, init) {
    let response;
    try {
        response = await fetch(`${PAYSTACK_API}${path}`, {
            ...init,
            headers: {
                Authorization: `Bearer ${secretKey()}`,
                "Content-Type": "application/json",
                ...(init?.headers ?? {}),
            },
            signal: AbortSignal.timeout(10_000),
        });
    }
    catch (error) {
        throw new PaystackError(error instanceof Error ? error.message : "Paystack network error", true);
    }
    const body = (await response.json().catch(() => null));
    if (!response.ok || !body?.status) {
        throw new PaystackError(body?.message || `Paystack returned HTTP ${response.status}`, response.status >= 500);
    }
    return body.data;
}
const initializeResponseSchema = z.object({
    authorization_url: z.string().url(),
    access_code: z.string().min(1),
    reference: z.string().min(1),
});
const verifyResponseSchema = z.object({
    status: z.string(),
    reference: z.string(),
    amount: z.number().int().nonnegative(),
    currency: z.string().length(3),
    paid_at: z.string().nullable().optional(),
    channel: z.string().optional(),
    gateway_response: z.string().optional(),
    customer: z
        .object({
        email: z.string().email().optional(),
    })
        .optional(),
    authorization: z
        .object({
        country_code: z.string().length(2).optional(),
    })
        .optional(),
});
export async function initializePaystackTransaction(input) {
    const data = await paystackRequest("/transaction/initialize", {
        method: "POST",
        body: JSON.stringify({
            email: input.email,
            amount: input.amountMinor,
            currency: input.currency,
            reference: input.reference,
            channels: ["card"],
            metadata: { niscTransactionId: input.transactionId },
        }),
    });
    return initializeResponseSchema.parse(data);
}
export async function verifyPaystackTransaction(reference) {
    const data = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
    return verifyResponseSchema.parse(data);
}
export function assertPaystackCurrencyEnabled(currency) {
    if (process.env.PAYSTACK_ENABLED !== "true") {
        throw new PaystackError("Paystack checkout is not enabled");
    }
    if (currency === "USD" && process.env.PAYSTACK_USD_ENABLED !== "true") {
        throw new PaystackError("USD card checkout is awaiting merchant activation");
    }
    if (currency === "KES" && process.env.PAYSTACK_KES_ENABLED !== "true") {
        throw new PaystackError("KES Paystack checkout is not enabled");
    }
}
