import { describe, expect, test } from "bun:test";
import { resolveProcedureRateLimit, stkPhoneRateKey } from "./rate-limit";

describe("payment start limits", () => {
	test("a checkout and a panel M-Pesa prompt share a tight cap", () => {
		for (const path of [
			"storefront.payment.initiateStkPush",
			"storefront.payment.initiatePaystackCheckout",
			"paymentGateway.mpesa.initiateStkPush",
			"paymentGateway.jenga.initiateCardPayment",
		]) {
			const limit = resolveProcedureRateLimit(path);
			expect(limit.anonymous).toBe(6);
			expect(limit.windowSec).toBe(600);
			expect(limit.hourly?.anonymous).toBe(15);
		}
	});

	test("the same phone in local and international form is one key", () => {
		expect(stkPhoneRateKey("0712 345 678")).toBe("stk-phone:712345678");
		expect(stkPhoneRateKey("+254712345678")).toBe("stk-phone:712345678");
	});
});
