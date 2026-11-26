import { describe, expect, test } from "bun:test";
import { withRetailPrices, withRetailTransferPrices, retailAmount } from "./domain-retail-pricing";
import { NEUTRAL_MARGIN_MAP, type MarginMap } from "./tld-margin-math";

const cfg = (over: Record<string, unknown>) => ({
	id: "x",
	name: "x",
	marginType: "PERCENTAGE",
	percentageMargin: null,
	fixedMargin: null,
	roundOff: null,
	isDefault: false,
	...over,
});

const map: MarginMap = {
	default: cfg({ percentageMargin: "20", isDefault: true }),
	overrides: { ke: cfg({ marginType: "FIXED", fixedMargin: "500" }) },
} as MarginMap;

describe("domain retail pricing", () => {
	test("adds the default margin to a .com price", () => {
		expect(retailAmount(map, "example.com", 1000)).toBe(1200);
	});

	test("uses the per-extension override", () => {
		expect(retailAmount(map, "example.ke", 1000)).toBe(1500);
	});

	test("rounds up to the configured step", () => {
		const rounded = { default: cfg({ percentageMargin: "10", roundOff: "50", isDefault: true }), overrides: {} } as MarginMap;
		expect(retailAmount(rounded, "a.com", 1000)).toBe(1100);
		expect(retailAmount(rounded, "a.com", 1010)).toBe(1150);
	});

	test("neutral map leaves prices unchanged", () => {
		expect(retailAmount(NEUTRAL_MARGIN_MAP, "a.com", 1234.5)).toBe(1234.5);
	});

	test("replaces only the reseller price and does not change the input", () => {
		const input = [
			{ domain: "a.com", status: "free", price: { reseller: { price: 1000, currency: "USD" } }, product: { price: 1 } },
		];
		const out = withRetailPrices(input, map);
		expect(out[0]!.price!.reseller!.price).toBe(1200);
		expect(out[0]!.price!.reseller!.currency).toBe("USD");
		expect(out[0]!.product).toEqual({ price: 1 });
		expect(input[0]!.price.reseller.price).toBe(1000);
	});

	test("leaves results without a numeric price untouched", () => {
		const taken = { domain: "a.com", status: "active" };
		const odd = { domain: "b.com", price: { reseller: { price: "n/a" } } };
		const out = withRetailPrices([taken, odd], map);
		expect(out[0]).toBe(taken);
		expect(out[1]).toBe(odd);
	});

	test("applies the margin to both transfer and create prices", () => {
		const out = withRetailTransferPrices({ domain: "a.ke", price: 1000, createPrice: 2000, other: 1 }, map);
		expect(out.price).toBe(1500);
		expect(out.createPrice).toBe(2500);
		expect(out.other).toBe(1);
	});
});
