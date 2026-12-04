/**
 * Website checkout email confirmation.
 *
 * A 6-digit code is emailed before any account is created. Codes are stored hashed in the
 * Better Auth `verification` table (10 minute expiry, 5 attempts). A correct code returns a
 * short-lived signed proof that `storefront.auth.register` requires for the same email.
 */
export declare const CHECKOUT_CODE_TTL_MINUTES = 10;
export declare function normalizeCheckoutEmail(email: string): string;
/** Replaces any earlier code for this email and returns the new one. */
export declare function issueCheckoutEmailCode(email: string): Promise<string>;
export type CheckoutCodeResult = {
    ok: true;
    proof: string;
} | {
    ok: false;
    reason: "invalid" | "expired" | "too_many_attempts";
};
export declare function verifyCheckoutEmailCode(email: string, code: string): Promise<CheckoutCodeResult>;
export declare function isValidCheckoutEmailProof(proof: string, email: string): boolean;
