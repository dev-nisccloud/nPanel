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
import { type MarginMap } from "./tld-margin-math";
type PriceBlock = {
    price?: unknown;
    currency?: unknown;
} & Record<string, unknown>;
type PricedDomainResult = {
    domain?: unknown;
    price?: ({
        reseller?: PriceBlock | null;
    } & Record<string, unknown>) | null;
} & Record<string, unknown>;
/** The real margin map, cached briefly. A margin change reaches the public within a minute. */
export declare function loadMarginMapCached(now?: number): Promise<MarginMap>;
/** For tests and for after staff change margins. */
export declare function resetMarginMapCache(): void;
/** One price with the margin for its extension applied, in the same currency. */
export declare function retailAmount(map: MarginMap, domain: string, amount: number): number;
/**
 * Returns the results with the registrar's reseller price replaced by the retail price. Results
 * without a numeric price are returned unchanged. The input is not modified.
 */
export declare function withRetailPrices<T extends PricedDomainResult>(results: T[], map: MarginMap): T[];
/** A domain transfer check result with the margin applied to the prices it carries. */
export declare function withRetailTransferPrices<T extends {
    domain?: unknown;
    price?: unknown;
    createPrice?: unknown;
}>(result: T, map: MarginMap): T;
export {};
