/**
 * Authoritative storefront cart pricing  never trust URL or client-supplied amounts.
 */
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { niscProductPlan } from "@npanel/db/schema/products";
import { hivelocityPricingSettings } from "@npanel/db/schema/hivelocity-pricing-settings";
import { agentCheckDomainAvailability } from "./agent-internal-tools/domains";
import { applyHivelocityMarginUsd, getDefaultHivelocityMarginSettings, } from "./hivelocity-display-pricing";
import { ceilConvertedPrice } from "./convert-price";
import { checkDomainTransferEligibility } from "./domain-transfer-check";
import { toRetailPrice } from "./agent-internal-tools/pricing";
import { hivelocityRequest } from "./hivelocity-client";
import { extractHivelocityProductMonthlyUsd } from "./hivelocity-product-pricing";
import { convertWithFxSnapshot, getAuthoritativeFxRate, } from "./fx-rates";
import { computeTaxTotals, resolveTaxPolicy } from "./tax-policy";
import { NISC_EMAIL_MARKETING_PRODUCT_ID } from "./nisc-email-marketing-billing";
export const storefrontBillingCycleSchema = z.enum([
    "MONTHLY",
    "YEARLY",
    "BIENNIALLY",
    "TRIENNIALLY",
    "QUADRENNIALLY",
]);
/** Service checkout: 1 / 12 / 24 / 48 months. */
export const STOREFRONT_SERVICE_BILLING_CYCLES = [
    "MONTHLY",
    "YEARLY",
    "BIENNIALLY",
    "QUADRENNIALLY",
];
/** Domain registration terms (years only  never monthly). */
export const STOREFRONT_DOMAIN_BILLING_CYCLES = [
    "YEARLY",
    "BIENNIALLY",
    "TRIENNIALLY",
    "QUADRENNIALLY",
];
export function billingCycleToMonths(cycle) {
    switch ((cycle ?? "").trim().toUpperCase()) {
        case "MONTHLY":
            return 1;
        case "YEARLY":
            return 12;
        case "BIENNIALLY":
            return 24;
        case "TRIENNIALLY":
            return 36;
        case "QUADRENNIALLY":
            return 48;
        default:
            return null;
    }
}
export function billingCycleToYears(cycle) {
    const months = billingCycleToMonths(cycle);
    if (!months || months < 12)
        return 1;
    return Math.round(months / 12);
}
export function isDomainYearlyBillingCycle(cycle) {
    const c = (cycle ?? "").trim().toUpperCase();
    return (c === "YEARLY" ||
        c === "BIENNIALLY" ||
        c === "TRIENNIALLY" ||
        c === "QUADRENNIALLY");
}
/** Zepo AI credit packs bought from the website cart; sold once, never renewed. */
export const ZEPO_AI_CREDITS_SERVICE_TYPE = "zeepo_ai";
/** Domains never use MONTHLY; transfers are always 1 year. */
export function normalizeStorefrontMainBillingCycle(serviceType, billingCycle) {
    if (serviceType === "domain_transfer")
        return "YEARLY";
    if (serviceType === ZEPO_AI_CREDITS_SERVICE_TYPE)
        return "MONTHLY";
    if (serviceType === "domain_registration") {
        return isDomainYearlyBillingCycle(billingCycle) ? billingCycle : "YEARLY";
    }
    return billingCycle;
}
const HIVELOCITY_SERVICE_TYPES = new Set(["vps", "vds", "dedicated_servers"]);
export const storefrontCartMainLineSchema = z.object({
    serviceType: z.string().min(1),
    planId: z.string().optional(),
    productId: z.string().optional(),
    planName: z.string().optional(),
    productName: z.string().optional(),
    billingCycle: storefrontBillingCycleSchema.default("MONTHLY"),
    locationName: z.string().optional(),
    bundleDomains: z.array(z.string().min(1)).optional(),
    transferProvider: z.enum(["kenic", "openprovider"]).optional(),
    providerPriceAmount: z.number().optional(),
    providerPriceCurrency: z.string().optional(),
    customerPriceAmount: z.number().optional(),
    customerPriceCurrency: z.string().optional(),
});
export const storefrontCartQuoteInputSchema = z.object({
    currency: z.enum(["KES", "USD"]).default("KES"),
    billingCountry: z.string().length(2).optional(),
    ipCountry: z.string().length(2).optional(),
    main: storefrontCartMainLineSchema,
    transferAuthCode: z.string().min(1).optional(),
    upsellDomain: z
        .object({
        domain: z.string().min(1),
        isExisting: z.boolean().optional(),
        isTransfer: z.boolean().optional(),
        provider: z.enum(["kenic", "openprovider"]).optional(),
    })
        .optional(),
    upsellHosting: z
        .object({
        serviceType: z.enum(["web_hosting", "wordpress_hosting", "email_hosting"]),
        planId: z.string().min(1),
        billingCycle: storefrontBillingCycleSchema,
    })
        .optional(),
    /** Nisc Outreach add-on, billed on the term the customer picks, as its own subscription. */
    upsellOutreach: z
        .object({
        planId: z.string().min(1),
        billingCycle: storefrontBillingCycleSchema.default("MONTHLY"),
    })
        .optional(),
    hivelocity: z
        .object({
        hivelocityProductId: z.number().int().positive(),
        locationName: z.string().min(1),
        selectedOsId: z.string().min(1),
        selectedOptionIds: z.array(z.number().int()),
    })
        .optional(),
});
function serviceTypeToHivelocityProductType(serviceType) {
    if (serviceType === "vps")
        return "VPS";
    if (serviceType === "vds")
        return "VDS";
    if (serviceType === "dedicated_servers")
        return "DEDICATED_SERVERS";
    return null;
}
/** Derive monthly/yearly KES from a plan's stored price + billing cycle. */
export function derivePlanPricingKes(niscPrice, planBillingCycle, checkoutCycle) {
    if (!niscPrice)
        return { monthly: 0, yearly: 0 };
    const price = Number.parseFloat(niscPrice);
    if (!Number.isFinite(price) || price <= 0)
        return { monthly: 0, yearly: 0 };
    const cycle = (planBillingCycle ?? "MONTHLY").toUpperCase();
    if (cycle === "MONTHLY") {
        return { monthly: Math.round(price), yearly: Math.round(price * 12) };
    }
    if (cycle === "YEARLY") {
        return { monthly: Math.round(price / 12), yearly: Math.round(price) };
    }
    return { monthly: Math.round(price), yearly: Math.round(price * 12) };
}
export function pickCheckoutPrice(pricing, billingCycle) {
    if (billingCycle === "MONTHLY")
        return pricing.monthly;
    const years = billingCycleToYears(billingCycle);
    return Math.round(pricing.yearly * years);
}
function marginRowFromSettings(row) {
    return {
        marginType: row.marginType,
        percentageMargin: row.percentageMargin,
        fixedMargin: row.fixedMargin,
        roundOff: row.roundOff,
    };
}
async function fetchHivelocityPricingMargins(productType) {
    const [row] = await db
        .select()
        .from(hivelocityPricingSettings)
        .where(and(eq(hivelocityPricingSettings.productType, productType), eq(hivelocityPricingSettings.isDefault, true)))
        .limit(1);
    if (!row) {
        const base = await getDefaultHivelocityMarginSettings(productType);
        return { base, os: base, addons: base };
    }
    return {
        base: marginRowFromSettings(row),
        os: marginRowFromSettings({
            marginType: row.osMarginType,
            percentageMargin: row.osPercentageMargin,
            fixedMargin: row.osFixedMargin,
            roundOff: row.osRoundOff,
        }),
        addons: marginRowFromSettings({
            marginType: row.addonsMarginType,
            percentageMargin: row.addonsPercentageMargin,
            fixedMargin: row.addonsFixedMargin,
            roundOff: row.addonsRoundOff,
        }),
    };
}
function usdLineToKes(monthlyUsd, margin, kesRate) {
    if (monthlyUsd <= 0)
        return 0;
    const marginedUsd = applyHivelocityMarginUsd(margin, monthlyUsd);
    return ceilConvertedPrice(marginedUsd * kesRate);
}
function parseOptionMonthlyUsd(row) {
    const price = Number(row.monthlyPrice ?? row.monthly_price ?? row.price ?? 0);
    return Number.isFinite(price) && price > 0 ? price : 0;
}
function parseOptionName(row) {
    return String(row.name ?? row.optionName ?? row.operatingSystem ?? "").trim();
}
export async function resolveNiscPlanQuote(planId, billingCycle) {
    const plan = await db.query.niscProductPlan.findFirst({
        where: and(eq(niscProductPlan.id, planId), eq(niscProductPlan.isActive, true), eq(niscProductPlan.hidden, false)),
        with: {
            product: { columns: { hidden: true, isActive: true } },
        },
        columns: {
            id: true,
            productId: true,
            name: true,
            price: true,
            billingCycle: true,
            currency: true,
        },
    });
    if (!plan?.product || plan.product.hidden || !plan.product.isActive) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "The selected plan is no longer available.",
        });
    }
    if (isOneTimePlanCycle(plan.billingCycle)) {
        if (billingCycle !== "MONTHLY") {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "This is a one-time purchase and has no billing term.",
            });
        }
        const price = Number.parseFloat(plan.price ?? "");
        const amount = Number.isFinite(price) && price > 0 ? Math.round(price * 100) / 100 : 0;
        return {
            monthly: amount,
            yearly: amount,
            planName: plan.name ?? "",
            currency: plan.currency ?? "KES",
        };
    }
    const pricing = derivePlanPricingKes(plan.price, plan.billingCycle, billingCycle);
    return {
        ...pricing,
        planName: plan.name ?? "",
        currency: plan.currency ?? "KES",
    };
}
/** Plans sold once (e.g. Zepo AI credit packs): priced as-is and checked out with the MONTHLY cycle. */
export function isOneTimePlanCycle(planBillingCycle) {
    const cycle = (planBillingCycle ?? "").trim().toUpperCase();
    return cycle === "CUSTOM" || cycle === "ONE_TIME";
}
export async function resolveDomainRetailPriceKes(domain) {
    const normalized = domain.trim().toLowerCase();
    const dotIndex = normalized.indexOf(".");
    if (dotIndex <= 0) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid domain name.",
        });
    }
    const name = normalized.slice(0, dotIndex);
    const extension = normalized.slice(dotIndex);
    const result = await agentCheckDomainAvailability({
        name,
        extensions: [extension],
        targetCurrency: "KES",
    });
    const entry = result.checked.find((d) => d.domain === normalized);
    if (!entry?.price?.amount || entry.price.amount <= 0) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: `Could not resolve pricing for ${normalized}.`,
        });
    }
    return Math.round(entry.price.amount);
}
export async function resolveDomainTransferUpsellPriceKes(domain) {
    const result = await checkDomainTransferEligibility(domain);
    if (!result.transferrable || result.price == null || !Number.isFinite(result.price)) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: result.error ?? "This domain cannot be transferred.",
        });
    }
    const retail = await toRetailPrice(result.price, result.currency ?? "USD", "KES", domain);
    if (!retail?.amount || retail.amount <= 0) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: `Could not resolve transfer pricing for ${domain.trim().toLowerCase()}.`,
        });
    }
    return retail.amount;
}
async function resolveDomainBundlePriceKes(domains) {
    if (domains.length === 0) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Domain bundle requires at least one domain.",
        });
    }
    let total = 0;
    for (const domain of domains) {
        total += await resolveDomainRetailPriceKes(domain);
    }
    return total;
}
export async function resolveHivelocityBasePricing(serviceType, hivelocityProductId, locationName) {
    const productType = serviceTypeToHivelocityProductType(serviceType);
    if (!productType) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid Hivelocity service type.",
        });
    }
    const raw = await hivelocityRequest(`/inventory/product/${hivelocityProductId}`, { requireApiKey: true });
    const baseMonthlyUsd = extractHivelocityProductMonthlyUsd(raw, {
        locationName,
        productId: hivelocityProductId,
    });
    if (baseMonthlyUsd <= 0) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "Could not resolve server plan pricing.",
        });
    }
    const [margins, kesFx] = await Promise.all([
        fetchHivelocityPricingMargins(productType),
        getAuthoritativeFxRate("USD", "KES"),
    ]);
    const baseKes = usdLineToKes(baseMonthlyUsd, margins.base, kesFx.rate);
    const monthly = baseKes;
    const yearly = Math.round(monthly * 12);
    return { monthly, yearly };
}
async function resolveHivelocityMainPricing(serviceType, hivelocityProductId, config) {
    const productType = serviceTypeToHivelocityProductType(serviceType);
    if (!productType) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid Hivelocity service type.",
        });
    }
    const raw = await hivelocityRequest(`/inventory/product/${hivelocityProductId}`, { requireApiKey: true });
    const baseMonthlyUsd = extractHivelocityProductMonthlyUsd(raw, {
        locationName: config.locationName,
        productId: hivelocityProductId,
    });
    if (baseMonthlyUsd <= 0) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "Could not resolve server plan pricing.",
        });
    }
    const [margins, kesFx, osRaw, optionsRaw] = await Promise.all([
        fetchHivelocityPricingMargins(productType),
        getAuthoritativeFxRate("USD", "KES"),
        hivelocityRequest(`/product/${hivelocityProductId}/operating-systems`, {
            requireApiKey: true,
        }),
        hivelocityRequest(`/product/${hivelocityProductId}/options`, {
            query: { groupBy: "upgrade" },
            requireApiKey: true,
        }),
    ]);
    const baseKes = usdLineToKes(baseMonthlyUsd, margins.base, kesFx.rate);
    const lines = [{ kind: "base", name: "Server", monthlyKes: baseKes }];
    let extrasKes = 0;
    let osName = "";
    let osOptionId = null;
    let osPriceUsd = 0;
    const osRows = Array.isArray(osRaw) ? osRaw : [];
    for (const row of osRows) {
        if (!row || typeof row !== "object")
            continue;
        const r = row;
        if (String(r.id) !== config.selectedOsId)
            continue;
        osPriceUsd = parseOptionMonthlyUsd(r);
        const osKes = usdLineToKes(osPriceUsd, margins.os, kesFx.rate);
        extrasKes += osKes;
        osName = parseOptionName(r);
        osOptionId = Number.isFinite(Number(r.id)) ? Number(r.id) : null;
        lines.push({
            kind: "os",
            name: osName || "Operating system",
            ...(osOptionId != null ? { optionId: osOptionId } : {}),
            monthlyKes: osKes,
        });
        break;
    }
    const optionGroups = optionsRaw && typeof optionsRaw === "object" && !Array.isArray(optionsRaw)
        ? optionsRaw
        : {};
    const selectedOptionSet = new Set(config.selectedOptionIds);
    const pricedOptionIds = new Set();
    let addonsPriceUsd = 0;
    for (const value of Object.values(optionGroups)) {
        const rows = Array.isArray(value) ? value : [];
        for (const row of rows) {
            if (!row || typeof row !== "object")
                continue;
            const r = row;
            const id = Number(r.id);
            if (!selectedOptionSet.has(id) || pricedOptionIds.has(id))
                continue;
            pricedOptionIds.add(id);
            const usd = parseOptionMonthlyUsd(r);
            const kes = usdLineToKes(usd, margins.addons, kesFx.rate);
            addonsPriceUsd += usd;
            extrasKes += kes;
            lines.push({ kind: "addon", name: parseOptionName(r) || `Add-on ${id}`, optionId: id, monthlyKes: kes });
        }
    }
    const monthly = baseKes + extrasKes;
    const yearly = Math.round(monthly * 12);
    return {
        monthly,
        yearly,
        details: {
            productType,
            osName,
            osOptionId,
            optionIds: [...pricedOptionIds],
            basePriceUsd: baseMonthlyUsd,
            osPriceUsd,
            addonsPriceUsd,
            usdToKesRate: kesFx.rate,
            lines,
        },
    };
}
export async function resolveMainLineQuote(main, hivelocity) {
    const billingCycle = main.billingCycle;
    const productName = main.productName?.trim() || "Nisc Cloud Service";
    if (main.serviceType === "domain_transfer") {
        const domain = main.planName?.trim();
        if (!domain) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Domain transfer requires a domain name.",
            });
        }
        const amount = main.customerPriceAmount;
        if (amount == null || !Number.isFinite(amount) || amount <= 0) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Invalid transfer price. Please restart checkout from the transfer page.",
            });
        }
        return {
            monthly: 0,
            yearly: Math.round(amount),
            planName: domain,
            productName: productName || "Domain Transfer",
            currency: main.customerPriceCurrency?.trim() || "KES",
        };
    }
    if (main.serviceType === "domain_registration") {
        if (main.bundleDomains && main.bundleDomains.length > 0) {
            const yearly = await resolveDomainBundlePriceKes(main.bundleDomains);
            return {
                monthly: 0,
                yearly,
                planName: main.planName?.trim() || main.bundleDomains.join(", "),
                productName: main.productName?.trim() || "Domain Bundle",
                currency: "KES",
            };
        }
        const domain = main.planName?.trim();
        if (!domain) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Domain registration requires a domain name.",
            });
        }
        const yearly = await resolveDomainRetailPriceKes(domain);
        return {
            monthly: 0,
            yearly,
            planName: domain,
            productName: productName || "Domain Registration",
            currency: "KES",
        };
    }
    if (HIVELOCITY_SERVICE_TYPES.has(main.serviceType)) {
        const productId = Number(main.planId);
        if (!Number.isFinite(productId) || productId <= 0) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Invalid server plan.",
            });
        }
        // Base product price until the customer selects OS / add-ons on the cart page.
        if (!hivelocity?.selectedOsId) {
            const pricing = await resolveHivelocityBasePricing(main.serviceType, productId, main.locationName);
            return {
                ...pricing,
                planName: main.planName?.trim() || "Server Plan",
                productName,
                currency: "KES",
            };
        }
        const pricing = await resolveHivelocityMainPricing(main.serviceType, productId, hivelocity);
        return {
            monthly: pricing.monthly,
            yearly: pricing.yearly,
            planName: main.planName?.trim() || "Server Plan",
            productName,
            currency: "KES",
            hivelocity: pricing.details,
        };
    }
    if (!main.planId?.trim()) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "A plan must be selected.",
        });
    }
    const planQuote = await resolveNiscPlanQuote(main.planId, billingCycle);
    return {
        monthly: planQuote.monthly,
        yearly: planQuote.yearly,
        planName: main.planName?.trim() || planQuote.planName,
        productName,
        currency: planQuote.currency,
    };
}
/** Outreach add-on lines may only reference an active, public plan of the Outreach product. */
export async function assertOutreachUpsellPlan(planId) {
    const plan = await db.query.niscProductPlan.findFirst({
        where: and(eq(niscProductPlan.id, planId), eq(niscProductPlan.productId, NISC_EMAIL_MARKETING_PRODUCT_ID), eq(niscProductPlan.isActive, true), eq(niscProductPlan.hidden, false)),
        columns: { id: true },
    });
    if (!plan) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "The selected Nisc Outreach plan is no longer available.",
        });
    }
}
export async function computeStorefrontCartQuote(input) {
    const parsed = storefrontCartQuoteInputSchema.parse(input);
    const targetCurrency = parsed.currency;
    const toKes = async (amount, sourceCurrency) => {
        const snapshot = await getAuthoritativeFxRate(sourceCurrency, "KES");
        return convertWithFxSnapshot(amount, snapshot);
    };
    // Domains: yearly terms only. Transfers are always 1 year.
    const effectiveBillingCycle = normalizeStorefrontMainBillingCycle(parsed.main.serviceType, parsed.main.billingCycle);
    const mainQuote = await resolveMainLineQuote(parsed.main, parsed.hivelocity);
    if (mainQuote.hivelocity && !mainQuote.hivelocity.osName) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "The selected operating system is no longer available for this server. Choose another one.",
        });
    }
    const mainMonthlyKes = await toKes(mainQuote.monthly, mainQuote.currency);
    const mainYearlyKes = await toKes(mainQuote.yearly, mainQuote.currency);
    let sourceSubtotal = pickCheckoutPrice({ monthly: mainMonthlyKes, yearly: mainYearlyKes }, effectiveBillingCycle);
    if (parsed.upsellDomain && !parsed.upsellDomain.isExisting) {
        if (parsed.upsellDomain.isTransfer) {
            sourceSubtotal += await resolveDomainTransferUpsellPriceKes(parsed.upsellDomain.domain);
        }
        else {
            sourceSubtotal += await resolveDomainRetailPriceKes(parsed.upsellDomain.domain);
        }
    }
    if (parsed.upsellHosting) {
        const hostingPlan = await resolveNiscPlanQuote(parsed.upsellHosting.planId, parsed.upsellHosting.billingCycle);
        const hostingMonthlyKes = await toKes(hostingPlan.monthly, hostingPlan.currency);
        const hostingYearlyKes = await toKes(hostingPlan.yearly, hostingPlan.currency);
        sourceSubtotal += pickCheckoutPrice({ monthly: hostingMonthlyKes, yearly: hostingYearlyKes }, parsed.upsellHosting.billingCycle);
    }
    if (parsed.upsellOutreach) {
        if (parsed.main.serviceType === "email_marketing") {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Nisc Outreach is already the main item in this cart.",
            });
        }
        await assertOutreachUpsellPlan(parsed.upsellOutreach.planId);
        const outreachCycle = parsed.upsellOutreach.billingCycle;
        const outreachPlan = await resolveNiscPlanQuote(parsed.upsellOutreach.planId, outreachCycle);
        sourceSubtotal += pickCheckoutPrice({
            monthly: await toKes(outreachPlan.monthly, outreachPlan.currency),
            yearly: await toKes(outreachPlan.yearly, outreachPlan.currency),
        }, outreachCycle);
    }
    if (sourceSubtotal < 1) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Unable to calculate a valid checkout total.",
        });
    }
    const taxPolicy = resolveTaxPolicy({
        billingCountry: parsed.billingCountry,
        ipCountry: parsed.ipCountry,
    });
    const sourceTax = computeTaxTotals(sourceSubtotal, taxPolicy.rate, "KES");
    const sourceTaxAmount = sourceTax.taxAmount;
    const sourceTotal = sourceTax.total;
    const fxSnapshot = await getAuthoritativeFxRate("KES", targetCurrency);
    const subtotal = convertWithFxSnapshot(sourceSubtotal, fxSnapshot);
    const monthlyPrice = convertWithFxSnapshot(mainMonthlyKes, fxSnapshot);
    const yearlyPrice = convertWithFxSnapshot(mainYearlyKes, fxSnapshot);
    const taxAmount = convertWithFxSnapshot(sourceTaxAmount, fxSnapshot);
    const total = convertWithFxSnapshot(sourceTotal, fxSnapshot);
    return {
        currency: targetCurrency,
        sourceCurrency: "KES",
        sourceSubtotal,
        sourceTaxAmount,
        sourceTotal,
        fxRate: fxSnapshot.rate,
        fxProvider: fxSnapshot.provider,
        fxTimestamp: fxSnapshot.retrievedAt,
        fxExpiresAt: fxSnapshot.expiresAt,
        taxPolicyId: taxPolicy.id,
        taxRate: taxPolicy.rate,
        taxEvidenceMismatch: taxPolicy.evidenceMismatch,
        monthlyPrice,
        yearlyPrice,
        planName: mainQuote.planName,
        productName: mainQuote.productName,
        serviceType: parsed.main.serviceType,
        planId: parsed.main.planId,
        productId: parsed.main.productId,
        locationName: parsed.main.locationName,
        billingCycle: effectiveBillingCycle,
        subtotal,
        taxAmount,
        total,
    };
}
