import { describe, expect, test } from "bun:test";
import { computeCeilVatTotals, reverseCeilVatToExVat } from "./convert-price";
import { calculateRenewalPrice } from "./subscription-renewal-pricing";

/**
 * The renewal dialog turns a VAT-inclusive agreed price into an ex-VAT order line using
 * reverseCeilVatToExVat, and the server price check uses the same conversion for its floor. These
 * tests pin the property the fix relies on: the customer is never charged more than the agreed
 * price, and at most one shilling less.
 */
describe("renewal VAT conversion", () => {
	const agreedPrices = ["1160", "5800.00", "13999.99", "24650", "120000", "999", "1"];
	const cycles = ["MONTHLY", "YEARLY", "BIENNIALLY"] as const;

	test("the charged total is never above the agreed price and at most one shilling below", () => {
		for (const agreed of agreedPrices) {
			for (const from of cycles) {
				for (const to of cycles) {
					const incVat = Number.parseFloat(calculateRenewalPrice(agreed, from, to));
					if (!(incVat > 0)) continue;
					const exVat = reverseCeilVatToExVat(incVat);
					const charged = computeCeilVatTotals(exVat).totalIncVat;
					expect(charged).toBeLessThanOrEqual(Math.ceil(incVat));
					expect(charged).toBeGreaterThanOrEqual(Math.ceil(incVat) - 1);
				}
			}
		}
	});

	test("treating the VAT-inclusive price as ex-VAT would overcharge by VAT (the old bug)", () => {
		const incVat = 14000;
		const wrongTotal = computeCeilVatTotals(incVat).totalIncVat;
		expect(wrongTotal).toBeGreaterThan(incVat);
	});
});
