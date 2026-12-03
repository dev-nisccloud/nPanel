function country(value) {
    const normalized = value?.trim().toUpperCase();
    return normalized && /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}
function configuredStandardRate() {
    const raw = Number(process.env.STOREFRONT_DEFAULT_VAT_RATE ?? "16");
    if (!Number.isFinite(raw) || raw < 0 || raw > 100)
        return 0.16;
    return raw / 100;
}
/**
 * IP is evidence only and never determines tax. Foreign zero-rating remains
 * disabled unless explicitly approved and enabled; the safe default is 16%.
 */
export function resolveTaxPolicy(evidence) {
    const billingCountry = country(evidence.billingCountry);
    const paymentCountry = country(evidence.paymentCountry);
    const ipCountry = country(evidence.ipCountry);
    const known = [billingCountry, paymentCountry, ipCountry].filter((value) => Boolean(value));
    const evidenceMismatch = new Set(known).size > 1;
    const zeroRatingEnabled = process.env.FOREIGN_SERVICE_ZERO_RATING_ENABLED === "true";
    const verifiedForeign = billingCountry != null &&
        billingCountry !== "KE" &&
        paymentCountry != null &&
        paymentCountry !== "KE";
    if (zeroRatingEnabled && verifiedForeign) {
        return { id: "EXPORT_ZERO_RATED", rate: 0, evidenceMismatch };
    }
    return {
        id: "STANDARD_VAT",
        rate: configuredStandardRate(),
        evidenceMismatch,
    };
}
export function computeTaxTotals(subtotal, rate, currency) {
    if (!Number.isFinite(subtotal) || subtotal < 0) {
        throw new Error("Invalid taxable subtotal");
    }
    const taxRaw = subtotal * rate;
    const taxAmount = currency.toUpperCase() === "KES"
        ? Math.ceil(taxRaw)
        : Math.round(taxRaw * 100) / 100;
    return {
        subtotal,
        taxAmount,
        total: Math.round((subtotal + taxAmount) * 100) / 100,
    };
}
