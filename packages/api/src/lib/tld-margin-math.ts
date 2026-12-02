/**
 * Pure TLD margin maths: no database. Kept apart from tld-margin.ts so it can be tested and reused
 * without loading the database or environment.
 */

/**
 * The margin shown to customers and the public. It adds nothing: customer-facing prices already
 * include the real margin when they leave the server, so the real numbers are never sent out.
 */
export const NEUTRAL_MARGIN_CONFIG: MarginConfig = {
	marginType: "FIXED",
	percentageMargin: null,
	fixedMargin: "0",
	roundOff: null,
};

export const NEUTRAL_MARGIN_MAP: MarginMap = { default: NEUTRAL_MARGIN_CONFIG, overrides: {} };

export type MarginConfig = {
	id?: string;
	name?: string;
	marginType: "PERCENTAGE" | "FIXED" | string | null;
	percentageMargin: string | null;
	fixedMargin: string | null;
	roundOff: string | null;
	isDefault?: boolean;
};

export type MarginMap = {
	default: MarginConfig | null;
	overrides: Record<string, MarginConfig>;
};

/** Lowercase, strip leading dots: `.COM` / `com` → `com`. */
export function normalizeTldExtension(input: string): string {
	return input.trim().toLowerCase().replace(/^\.+/, "");
}

/**
 * Extension from a domain: everything after the first label.
 * `example.co.ke` → `co.ke`, `foo.com` → `com`.
 */
export function extractExtensionFromDomain(domain: string): string {
	const normalized = domain.trim().toLowerCase();
	const idx = normalized.indexOf(".");
	if (idx < 0) return normalizeTldExtension(normalized);
	return normalized.slice(idx + 1);
}

/** Same formula as use-domain-pricing / agent pricing. */
export function applyMargin(price: number, margin: MarginConfig | null): number {
	if (!margin) return price;

	let finalPrice = price;

	if (margin.marginType === "PERCENTAGE" && margin.percentageMargin) {
		const pct = parseFloat(margin.percentageMargin);
		if (!Number.isNaN(pct)) {
			finalPrice = price + (price * pct) / 100;
		}
	} else if (margin.marginType === "FIXED" && margin.fixedMargin) {
		const fixed = parseFloat(margin.fixedMargin);
		if (!Number.isNaN(fixed)) {
			finalPrice = price + fixed;
		}
	}

	if (margin.roundOff) {
		const step = parseFloat(margin.roundOff);
		if (!Number.isNaN(step) && step > 0) {
			finalPrice = Math.ceil(finalPrice / step) * step;
		}
	}

	return finalPrice;
}

/** Resolve override for extension/domain, else platform default. */
export function resolveMarginForExtension(
	map: MarginMap,
	extensionOrDomain: string | undefined | null,
): MarginConfig | null {
	if (!extensionOrDomain) return map.default;
	const key = extensionOrDomain.includes(".")
		? extractExtensionFromDomain(extensionOrDomain)
		: normalizeTldExtension(extensionOrDomain);
	if (key && map.overrides[key]) return map.overrides[key];
	return map.default;
}
