/**
 * Pure TLD margin maths: no database. Kept apart from tld-margin.ts so it can be tested and reused
 * without loading the database or environment.
 */
/**
 * The margin shown to customers and the public. It adds nothing: customer-facing prices already
 * include the real margin when they leave the server, so the real numbers are never sent out.
 */
export const NEUTRAL_MARGIN_CONFIG = {
    marginType: "FIXED",
    percentageMargin: null,
    fixedMargin: "0",
    roundOff: null,
};
export const NEUTRAL_MARGIN_MAP = { default: NEUTRAL_MARGIN_CONFIG, overrides: {} };
/** Lowercase, strip leading dots: `.COM` / `com` → `com`. */
export function normalizeTldExtension(input) {
    return input.trim().toLowerCase().replace(/^\.+/, "");
}
/**
 * Extension from a domain: everything after the first label.
 * `example.co.ke` → `co.ke`, `foo.com` → `com`.
 */
export function extractExtensionFromDomain(domain) {
    const normalized = domain.trim().toLowerCase();
    const idx = normalized.indexOf(".");
    if (idx < 0)
        return normalizeTldExtension(normalized);
    return normalized.slice(idx + 1);
}
/** Same formula as use-domain-pricing / agent pricing. */
export function applyMargin(price, margin) {
    if (!margin)
        return price;
    let finalPrice = price;
    if (margin.marginType === "PERCENTAGE" && margin.percentageMargin) {
        const pct = parseFloat(margin.percentageMargin);
        if (!Number.isNaN(pct)) {
            finalPrice = price + (price * pct) / 100;
        }
    }
    else if (margin.marginType === "FIXED" && margin.fixedMargin) {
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
export function resolveMarginForExtension(map, extensionOrDomain) {
    if (!extensionOrDomain)
        return map.default;
    const key = extensionOrDomain.includes(".")
        ? extractExtensionFromDomain(extensionOrDomain)
        : normalizeTldExtension(extensionOrDomain);
    if (key && map.overrides[key])
        return map.overrides[key];
    return map.default;
}
