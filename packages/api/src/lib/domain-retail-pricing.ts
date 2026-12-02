/**
 * Domain prices for customers and the public.
 *
 * The registrar's price is Nisc's cost. Nisc adds a margin on top, per extension. This used to
 * happen in the browser, which meant the public availability check returned the cost and a public
 * endpoint returned the margin, so anyone could read both.
 *
 * Now, for callers who are not Nisc HQ staff, the server applies the margin before the response
 * leaves and the margin endpoints return zero. Staff still receive the raw price and the real
 * margin so the HQ pages work as before.
 */

import { applyMargin, resolveMarginForExtension, type MarginMap } from "./tld-margin-math";

type PriceBlock = { price?: unknown; currency?: unknown } & Record<string, unknown>;

type PricedDomainResult = {
	domain?: unknown;
	price?: ({ reseller?: PriceBlock | null } & Record<string, unknown>) | null;
} & Record<string, unknown>;

const MARGIN_MAP_TTL_MS = 60_000;
let cachedMap: { map: MarginMap; expiresAt: number } | null = null;

/** The real margin map, cached briefly. A margin change reaches the public within a minute. */
export async function loadMarginMapCached(now = Date.now()): Promise<MarginMap> {
	if (cachedMap && cachedMap.expiresAt > now) return cachedMap.map;
	// Loaded on first use so the pure functions below do not pull in the database.
	const { loadMarginMap } = await import("./tld-margin");
	const map = await loadMarginMap();
	cachedMap = { map, expiresAt: now + MARGIN_MAP_TTL_MS };
	return map;
}

/** For tests and for after staff change margins. */
export function resetMarginMapCache(): void {
	cachedMap = null;
}

/** One price with the margin for its extension applied, in the same currency. */
export function retailAmount(map: MarginMap, domain: string, amount: number): number {
	return applyMargin(amount, resolveMarginForExtension(map, domain));
}

/**
 * Returns the results with the registrar's reseller price replaced by the retail price. Results
 * without a numeric price are returned unchanged. The input is not modified.
 */
export function withRetailPrices<T extends PricedDomainResult>(results: T[], map: MarginMap): T[] {
	return results.map((result) => {
		const reseller = result.price?.reseller;
		const raw = reseller?.price;
		const domain = result.domain;
		if (typeof raw !== "number" || !Number.isFinite(raw) || typeof domain !== "string") {
			return result;
		}
		return {
			...result,
			price: {
				...result.price,
				reseller: { ...reseller, price: retailAmount(map, domain, raw) },
			},
		};
	});
}

/** A domain transfer check result with the margin applied to the prices it carries. */
export function withRetailTransferPrices<
	T extends { domain?: unknown; price?: unknown; createPrice?: unknown },
>(result: T, map: MarginMap): T {
	const domain = result.domain;
	if (typeof domain !== "string") return result;
	const next: T = { ...result };
	if (typeof result.price === "number" && Number.isFinite(result.price)) {
		next.price = retailAmount(map, domain, result.price) as T["price"];
	}
	if (typeof result.createPrice === "number" && Number.isFinite(result.createPrice)) {
		next.createPrice = retailAmount(map, domain, result.createPrice) as T["createPrice"];
	}
	return next;
}
