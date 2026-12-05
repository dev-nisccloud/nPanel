import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, type SQL, desc, eq, gte, ilike, inArray, isNull, lte, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import {
	niscClientSubscription,
	niscClientSubscriptionActivityLog,
	niscClientSubscriptionNote,
	niscClientSubscriptionRenewal,
	niscClientSubscriptionUsage,
	niscCommissionEntry,
	niscProduct,
	niscProductPlan,
} from "@npanel/db/schema/products";
import { hostingSubscription } from "@npanel/db/schema/hosting";
import {
	ensureOneTimeServicesProduct,
	ONE_TIME_PROGRESS_STATUSES,
} from "../lib/one-time-services";
import { team, teamMember } from "@npanel/db/schema/teams";
import { protectedProcedure, router } from "../trpc";
import {
	getPleskWebspaceId,
	isHigherCatalogPlan,
	matchCatalogPlanByServiceDetails,
	NON_CATALOG_UPGRADE_SERVICE_TYPES,
	PLESK_UPGRADE_SERVICE_TYPES,
	resolveCurrentCatalogPlanFromDb,
	toCatalogPlanIdentity,
} from "../lib/subscription-upgrade";
import { loadPleskWebspacePlan } from "../lib/plesk/switch-subscription";
import { getTeamLiveDomainsSummary } from "../lib/team-live-domains-summary";
import { CREATIVES_DESIGN_PRODUCT_ID } from "../lib/creatives-design-billing";
import { NISC_SEO_REPORTS_PRODUCT_ID } from "../lib/seo-reports-billing";
import { NISC_MEDIA_BUYING_PRODUCT_ID } from "../lib/media-buying-billing";
import { NISC_DOMAINS_PRODUCT_ID } from "../lib/planless-services-billing";
import { resolveActiveNiscProductId } from "../lib/planless-product-resolver";
import { domainProductSqlFilter } from "../lib/nisc-domain-product";
import { ZEEPO_AI_PRODUCT_ID, ZEEPO_AI_USAGE_KIND } from "../lib/zeepo-ai-billing";
import { ZEEPO_AGENT_USAGE_KIND, ZEEPO_AI_AGENT_PRODUCT_ID } from "../lib/zeepo-agent-billing";

import { oneRelation } from "@npanel/db/one-relation";
// ============================================================================
// ZOD SCHEMAS   independent from the database schema layer
// ============================================================================

// --- Enum schemas ------------------------------------------------------------

const subscriptionStatusSchema = z.enum([
    "ACTIVE",
    "PENDING",
    "SUSPENDED",
    "CANCELLED",
    "EXPIRED",
    "PROCESSING",
    "FAILED",
    "UPGRADED",
    "DOWNGRADED",
]);

type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;

const pricingModelSchema = z.enum(["FIXED", "COMMISSION", "USAGE"]);

const billingCycleSchema = z.enum([
    "YEARLY",
    "MONTHLY",
    "BIENNIALLY",
    "CUSTOM",
    "ONE_TIME",
]);

const progressStatusSchema = z.enum(ONE_TIME_PROGRESS_STATUSES);

const hostingTypeSchema = z.enum([
    "WEB_HOSTING",
    "EMAIL_HOSTING",
    "RESELLER_HOSTING",
    "VPS_HOSTING",
    "DEDICATED_HOSTING",
]);

const renewalTypeSchema = z.enum(["FIXED_BILLING", "DOMAIN", "HOSTING"]);
const adAccountPlatformSchema = z.enum(["META_ADS", "GOOGLE_ADS", "LINKEDIN_ADS", "INSTAGRAM_ADS"]);

const commissionEntryStatusSchema = z.enum([
    "DRAFT",
    "INVOICED",
    "PAID",
    "WAIVED",
]);

// --- serviceRefs schema ------------------------------------------------------
// A free-form map of string → string | string[] for cross-table references.
// Examples: { socialMediaPageTokenId: "x" } | { creativeBriefIds: ["a","b"] }
const serviceRefsSchema = z
    .record(z.string(), z.union([z.string(), z.array(z.string())]))
    .optional();

// --- Create subscription schema ----------------------------------------------

const createSubscriptionInputSchema = z
    .object({
        // Subscription display name (e.g. domain name for Domains product)
        name: z.string().optional(),

        // Ownership
        userId: z.string().optional(),
        teamId: z.string().optional(),

        // Product / plan
        productId: z.string(),
        productPlanId: z.string().optional(),
        orderId: z.string().optional(),
        subscribedBy: z.string().optional(),
        recordedBy: z.string().optional(),

        // Lifecycle
        status: subscriptionStatusSchema.default("PENDING"),
        subscriptionDate: z.coerce.date().optional(),
        billingCycle: billingCycleSchema.optional(),
        nextRenewalDate: z.coerce.date().optional(),
        expiryDate: z.coerce.date().optional(),
        autoRenew: z.boolean().default(false),

        // Pricing snapshot
        pricingModel: pricingModelSchema,
        agreedPrice: z.string().optional(),
        agreedCurrency: z.string().default("KES"),
        agreedCost: z.string().optional(),
        agreedCostCurrency: z.string().optional(),
        providerCost: z.string().optional(),
        providerCostCurrency: z.string().optional(),
        agreedCommissionRate: z.number().positive().optional(),
        agreedCommissionBase: z.string().optional(),

        // Hosting / Plesk typed fields
        primaryDomain: z.string().optional(),
        pleskFilterId: z.string().optional(),
        pleskOwnerId: z.string().optional(),
        pleskFtpLogin: z.string().optional(),
        pleskFtpPassword: z.string().optional(),
        hostingType: hostingTypeSchema.optional(),

        // Domain / OpenProvider typed fields
        openProviderId: z.number().int().optional(),
        domainAuthCode: z.string().optional(),
        nameserverGroupId: z.string().optional(),

        // WordPress
        wpInstallationId: z.number().int().optional(),

        // Flexible cross-table references (JSONB)
        serviceRefs: serviceRefsSchema,

        // Backward compat
        hostingSubscriptionId: z.string().optional(),

        notes: z.string().optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
        progressPercent: z.number().int().min(0).max(100).nullable().optional(),
        progressStatus: progressStatusSchema.nullable().optional(),
    })
    .superRefine((data, ctx) => {
        if ((data.pricingModel === "FIXED" || data.pricingModel === "USAGE") && !data.billingCycle) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "billingCycle is required for FIXED/USAGE pricing subscriptions",
                path: ["billingCycle"],
            });
        }
        if (data.pricingModel === "COMMISSION" && data.agreedCommissionRate === undefined) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "agreedCommissionRate is required for COMMISSION pricing subscriptions",
                path: ["agreedCommissionRate"],
            });
        }
        if (data.pricingModel === "COMMISSION" && !data.agreedCommissionBase) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "agreedCommissionBase is required for COMMISSION pricing subscriptions",
                path: ["agreedCommissionBase"],
            });
        }
    });

const updateSubscriptionInputSchema = z.object({
    id: z.string(),
    name: z.string().nullable().optional(),
    userId: z.string().nullable().optional(),
    teamId: z.string().nullable().optional(),
    productPlanId: z.string().nullable().optional(),
    status: subscriptionStatusSchema.optional(),
    subscriptionDate: z.coerce.date().nullable().optional(),
    billingCycle: billingCycleSchema.optional(),
    nextRenewalDate: z.coerce.date().nullable().optional(),
    expiryDate: z.coerce.date().nullable().optional(),
    autoRenew: z.boolean().optional(),
    agreedPrice: z.string().nullable().optional(),
    agreedCurrency: z.string().optional(),
    agreedCommissionRate: z.number().positive().nullable().optional(),
    agreedCommissionBase: z.string().nullable().optional(),
    primaryDomain: z.string().nullable().optional(),
    pleskFilterId: z.string().optional(),
    pleskOwnerId: z.string().optional(),
    pleskFtpLogin: z.string().optional(),
    pleskFtpPassword: z.string().optional(),
    hostingType: hostingTypeSchema.nullable().optional(),
    openProviderId: z.number().int().optional(),
    domainAuthCode: z.string().optional(),
    nameserverGroupId: z.string().optional(),
    wpInstallationId: z.number().int().optional(),
    serviceRefs: serviceRefsSchema,
    notes: z.string().nullable().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    progressPercent: z.number().int().min(0).max(100).nullable().optional(),
    progressStatus: progressStatusSchema.nullable().optional(),
});

const cancelSubscriptionInputSchema = z.object({
    id: z.string(),
    reason: z.string().optional(),
});

const deleteSubscriptionInputSchema = z.object({
    id: z.string(),
});

const createOneTimeServiceInputSchema = z.object({
    name: z.string().trim().min(1, "Service name is required").max(200),
    teamId: z.string().min(1, "Organization is required"),
    status: subscriptionStatusSchema.default("ACTIVE"),
    subscriptionDate: z.coerce.date().nullable().optional(),
    expiryDate: z.coerce.date().nullable().optional(),
    nextRenewalDate: z.coerce.date().nullable().optional(),
    agreedPrice: z.string().optional(),
    agreedCurrency: z.string().default("KES"),
    progressPercent: z.number().int().min(0).max(100).default(0),
    progressStatus: progressStatusSchema.default("NOT_STARTED"),
    initialNote: z.string().trim().max(5000).optional(),
});

const updateProgressInputSchema = z.object({
    id: z.string(),
    progressPercent: z.number().int().min(0).max(100).optional(),
    progressStatus: progressStatusSchema.optional(),
});

const listNotesInputSchema = z.object({
    subscriptionId: z.string(),
});

const addNoteInputSchema = z.object({
    subscriptionId: z.string(),
    content: z.string().trim().min(1, "Note cannot be empty").max(5000),
});

const updateNoteInputSchema = z.object({
    id: z.string(),
    content: z.string().trim().min(1, "Note cannot be empty").max(5000),
});

const deleteNoteInputSchema = z.object({
    id: z.string(),
});

const subscriptionNoteOutputSchema = z.object({
    id: z.string(),
    subscriptionId: z.string(),
    userId: z.string(),
    userName: z.string().nullable(),
    content: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// --- List schema -------------------------------------------------------------

const getSubscriptionsInputSchema = z.object({
    userId: z.string().optional(),
    teamId: z.string().optional(),
    productId: z.string().optional(),
    productPlanId: z.string().optional(),
    pricingModel: pricingModelSchema.optional(),
    status: subscriptionStatusSchema.optional(),
    // Date range filter on subscriptionDate
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    limit: z.number().int().min(1).max(200).default(50),
    offset: z.number().int().min(0).default(0),
});

const getSubscriptionByIdInputSchema = z.object({
    id: z.string(),
    /** When provided (e.g. customer detail at /[teamSlug]/domains-portfolio/[id]), enforces that the subscription belongs to this team and the user is a member. */
    teamSlug: z.string().optional(),
    includeRenewals: z.boolean().default(false),
    includeCommissions: z.boolean().default(false),
});

const subscriptionUpgradeAccessInputSchema = z.object({
    subscriptionId: z.string(),
    teamSlug: z.string().optional(),
});

const upgradePlanOptionSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    price: z.string().nullable(),
    currency: z.string().nullable(),
    billingCycle: billingCycleSchema.nullable(),
    pricingModel: pricingModelSchema,
    isPopular: z.boolean(),
    isRecommended: z.boolean(),
});

const listUpgradePlansOutputSchema = z.object({
    upgradeable: z.boolean(),
    reason: z.string().nullable(),
    currentPlan: z
        .object({
            id: z.string(),
            name: z.string(),
            price: z.string().nullable(),
            currency: z.string().nullable(),
            billingCycle: billingCycleSchema.nullable(),
        })
        .nullable(),
    currentPrice: z.string().nullable(),
    currentCurrency: z.string().nullable(),
    currentPlanId: z.string().nullable(),
    minSortOrder: z.number(),
    productId: z.string(),
    productName: z.string(),
    teamId: z.string().nullable(),
    primaryDomain: z.string().nullable(),
    requiresPleskSwitch: z.boolean(),
    plans: z.array(upgradePlanOptionSchema),
});

const listUpgradePlansByPleskOutputSchema = listUpgradePlansOutputSchema.extend({
    subscriptionId: z.string().nullable(),
});

const catalogPlanFeatureRowSchema = z.object({
    key: z.string(),
    label: z.string(),
    description: z.string().optional(),
    available: z.boolean(),
    value: z.string().nullable(),
});

const matchCatalogPlanOutputSchema = z.object({
    plesk: z
        .object({
            planId: z.string().nullable(),
            planGuid: z.string().nullable(),
            planName: z.string().nullable(),
        })
        .nullable(),
    matchedProductId: z.string().nullable(),
    matchedPlanId: z.string().nullable(),
    products: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            serviceType: z.string(),
            features: z.array(
                z.object({
                    key: z.string(),
                    label: z.string(),
                    description: z.string().optional(),
                }),
            ),
            plans: z.array(
                z.object({
                    id: z.string(),
                    name: z.string(),
                    price: z.string().nullable(),
                    currency: z.string().nullable(),
                    billingCycle: z.string().nullable(),
                    sortOrder: z.number(),
                    features: z.array(catalogPlanFeatureRowSchema),
                }),
            ),
        }),
    ),
    plans: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            price: z.string().nullable(),
            currency: z.string().nullable(),
            billingCycle: z.string().nullable(),
            sortOrder: z.number(),
        }),
    ),
});

// --- Renewal schema ----------------------------------------------------------

const renewSubscriptionInputSchema = z.object({
    subscriptionId: z.string(),
    renewalType: renewalTypeSchema,
    renewedBy: z.string().optional(),
    renewalDate: z.coerce.date(),
    newExpiryDate: z.coerce.date().optional(),
    newNextRenewalDate: z.coerce.date().optional(),
    billingCycle: billingCycleSchema.optional(),
    status: subscriptionStatusSchema.default("ACTIVE"),
    renewalPrice: z.string().optional(),
    renewalCurrency: z.string().default("KES"),
    externalRenewalId: z.string().optional(),
    orderId: z.string().optional(),
    invoiceId: z.string().optional(),
    notes: z.string().optional(),
});

// --- Commission entry schemas ------------------------------------------------

const recordCommissionInputSchema = z.object({
    subscriptionId: z.string(),
    period: z
        .string()
        .regex(/^\d{4}-\d{2}$/, "period must be in YYYY-MM format"),
    baseAmount: z.number().positive(),
    baseAmountDescription: z.string().optional(),
    currency: z.string().default("KES"),
    notes: z.string().optional(),
});

const getCommissionEntriesInputSchema = z.object({
    subscriptionId: z.string().optional(),
    teamId: z.string().optional(),
    status: commissionEntryStatusSchema.optional(),
    periodFrom: z
        .string()
        .regex(/^\d{4}-\d{2}$/)
        .optional(),
    periodTo: z
        .string()
        .regex(/^\d{4}-\d{2}$/)
        .optional(),
});

const updateCommissionEntryInputSchema = z.object({
    id: z.string(),
    status: commissionEntryStatusSchema,
    invoiceId: z.string().optional(),
    notes: z.string().optional(),
});

const mediaBuyingProductOutputSchema = z.object({
    id: z.string(),
    name: z.string(),
    plans: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            pricingModel: pricingModelSchema,
            billingCycle: billingCycleSchema.nullable(),
            price: z.string().nullable(),
            currency: z.string().nullable(),
            agreedCommissionRate: z.number().nullable(),
            agreedCommissionBase: z.string().nullable(),
        }),
    ),
});

const adAccountLinkLookupInputSchema = z.object({
    platform: adAccountPlatformSchema,
    accountId: z.string().min(1),
});

const adAccountLinkLookupOutputSchema = z.object({
    hasLinkedSubscription: z.boolean(),
    subscriptionId: z.string().nullable(),
    teamId: z.string().nullable(),
    teamName: z.string().nullable(),
});

const linkedAdAccountsForTeamInputSchema = z.object({
    teamSlug: z.string().min(1),
    platform: adAccountPlatformSchema,
});
const linkedAdAccountItemSchema = z.object({
    accountId: z.string(),
    accountName: z.string().nullable(),
});

const createMediaBuyingSubscriptionInputSchema = z.object({
    teamId: z.string().min(1),
    productPlanId: z.string().min(1),
    platform: adAccountPlatformSchema,
    accountId: z.string().min(1),
    accountName: z.string().optional(),
    adServingFee: z.string().min(1),
    adServingFeeCurrency: z.enum(["USD", "EUR", "KES"]),
});

/** Search Console vs GA4 are separate subscription links (agency SEO Reports tabs). */
const seoLinkLookupInputSchema = z.discriminatedUnion("scope", [
    z.object({
        scope: z.literal("SEARCH_CONSOLE"),
        searchConsoleSiteUrl: z.string().min(1),
    }),
    z.object({
        scope: z.literal("GA4"),
        ga4PropertyId: z.string().min(1),
    }),
]);

const createSeoSubscriptionInputSchema = z.discriminatedUnion("scope", [
    z.object({
        scope: z.literal("SEARCH_CONSOLE"),
        teamId: z.string().min(1),
        productPlanId: z.string().min(1),
        searchConsoleSiteUrl: z.string().min(1),
        managementFee: z.string().min(1),
        managementFeeCurrency: z.enum(["USD", "EUR", "KES"]),
    }),
    z.object({
        scope: z.literal("GA4"),
        teamId: z.string().min(1),
        productPlanId: z.string().min(1),
        ga4PropertyId: z.string().min(1),
        ga4DisplayName: z.string().optional(),
        managementFee: z.string().min(1),
        managementFeeCurrency: z.enum(["USD", "EUR", "KES"]),
    }),
]);

const seoProductForSubscriptionOutputSchema = z.object({
    id: z.string(),
    name: z.string(),
    plans: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            pricingModel: pricingModelSchema,
            billingCycle: billingCycleSchema.nullable(),
            price: z.string().nullable(),
            currency: z.string().nullable(),
            agreedCommissionRate: z.number().nullable(),
            agreedCommissionBase: z.string().nullable(),
        }),
    ),
});

// --- Output schemas ----------------------------------------------------------

const subscriptionOutputSchema = z.object({
    id: z.string(),
    name: z.string().nullable(),
    userId: z.string().nullable(),
    teamId: z.string().nullable(),
    productId: z.string(),
    productPlanId: z.string().nullable(),
    orderId: z.string().nullable(),
    subscribedBy: z.string().nullable(),
    recordedBy: z.string().nullable(),
    status: subscriptionStatusSchema,
    subscriptionDate: z.date().nullable(),
    billingCycle: billingCycleSchema.nullable(),
    nextRenewalDate: z.date().nullable(),
    expiryDate: z.date().nullable(),
    autoRenew: z.boolean(),
    pricingModel: pricingModelSchema,
    agreedPrice: z.string().nullable(),
    agreedCurrency: z.string().nullable(),
    agreedCommissionRate: z.unknown().nullable(),
    agreedCommissionBase: z.string().nullable(),
    primaryDomain: z.string().nullable(),
    pleskFilterId: z.string().nullable(),
    pleskOwnerId: z.string().nullable(),
    pleskFtpLogin: z.string().nullable(),
    hostingType: hostingTypeSchema.nullable(),
    openProviderId: z.number().nullable(),
    domainAuthCode: z.string().nullable(),
    nameserverGroupId: z.string().nullable(),
    wpInstallationId: z.number().nullable(),
    serviceRefs: z.unknown().nullable(),
    hostingSubscriptionId: z.string().nullable(),
    notes: z.string().nullable(),
    metadata: z.unknown().nullable(),
    progressPercent: z.number().int().nullable(),
    progressStatus: progressStatusSchema.nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

const commissionEntryOutputSchema = z.object({
    id: z.string(),
    subscriptionId: z.string(),
    productPlanId: z.string(),
    teamId: z.string().nullable(),
    period: z.string(),
    baseAmount: z.unknown(),
    baseAmountDescription: z.string().nullable(),
    commissionRate: z.unknown(),
    commissionAmount: z.unknown(),
    currency: z.string(),
    status: commissionEntryStatusSchema,
    invoiceId: z.string().nullable(),
    notes: z.string().nullable(),
    createdBy: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
});

// ============================================================================
// HELPERS
// ============================================================================

function coerceEnumOrNull<T extends string>(
    value: unknown,
    allowed: readonly T[],
): T | null {
    if (value == null || value === "") return null;
    return (allowed as readonly string[]).includes(String(value))
        ? (String(value) as T)
        : null;
}

function mapSubscription(sub: any): z.infer<typeof subscriptionOutputSchema> {
    const statusParsed = subscriptionStatusSchema.safeParse(sub.status);
    const pricingParsed = pricingModelSchema.safeParse(sub.pricingModel);
    return {
        id: sub.id,
        name: sub.name ?? null,
        userId: sub.userId ?? null,
        teamId: sub.teamId ?? null,
        productId: sub.productId,
        productPlanId: sub.productPlanId ?? null,
        orderId: sub.orderId ?? null,
        subscribedBy: sub.subscribedBy ?? null,
        recordedBy: sub.recordedBy ?? null,
        status: statusParsed.success ? statusParsed.data : "PENDING",
        subscriptionDate: sub.subscriptionDate ?? null,
        billingCycle: coerceEnumOrNull(sub.billingCycle, billingCycleSchema.options),
        nextRenewalDate: sub.nextRenewalDate ?? null,
        expiryDate: sub.expiryDate ?? null,
        autoRenew: Boolean(sub.autoRenew),
        pricingModel: pricingParsed.success ? pricingParsed.data : "FIXED",
        agreedPrice: sub.agreedPrice ?? null,
        agreedCurrency: sub.agreedCurrency ?? "KES",
        agreedCommissionRate: sub.agreedCommissionRate ?? null,
        agreedCommissionBase: sub.agreedCommissionBase ?? null,
        primaryDomain: sub.primaryDomain ?? null,
        pleskFilterId: sub.pleskFilterId ?? null,
        pleskOwnerId: sub.pleskOwnerId ?? null,
        pleskFtpLogin: sub.pleskFtpLogin ?? null,
        hostingType: coerceEnumOrNull(sub.hostingType, hostingTypeSchema.options),
        openProviderId: sub.openProviderId ?? null,
        domainAuthCode: sub.domainAuthCode ?? null,
        nameserverGroupId: sub.nameserverGroupId ?? null,
        wpInstallationId: sub.wpInstallationId ?? null,
        serviceRefs: sub.serviceRefs ?? null,
        hostingSubscriptionId: sub.hostingSubscriptionId ?? null,
        notes: sub.notes ?? null,
        metadata: sub.metadata ?? null,
        progressPercent:
            typeof sub.progressPercent === "number" && Number.isFinite(sub.progressPercent)
                ? sub.progressPercent
                : sub.progressPercent == null
                  ? null
                  : Number.parseInt(String(sub.progressPercent), 10) || null,
        progressStatus: coerceEnumOrNull(sub.progressStatus, progressStatusSchema.options),
        createdAt: sub.createdAt,
        updatedAt: sub.updatedAt,
    };
}

function mapCommissionEntry(entry: any): z.infer<typeof commissionEntryOutputSchema> {
    return {
        id: entry.id,
        subscriptionId: entry.subscriptionId,
        productPlanId: entry.productPlanId,
        teamId: entry.teamId ?? null,
        period: entry.period,
        baseAmount: entry.baseAmount,
        baseAmountDescription: entry.baseAmountDescription ?? null,
        commissionRate: entry.commissionRate,
        commissionAmount: entry.commissionAmount,
        currency: entry.currency,
        status: entry.status,
        invoiceId: entry.invoiceId ?? null,
        notes: entry.notes ?? null,
        createdBy: entry.createdBy,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
    };
}

function buildListSubscriptionFilters(
    input: z.infer<typeof getSubscriptionsInputSchema> | undefined,
) {
    const parts: SQL[] = [];
    if (input?.userId !== undefined) parts.push(eq(niscClientSubscription.userId, input.userId));
    if (input?.teamId !== undefined) parts.push(eq(niscClientSubscription.teamId, input.teamId));
    if (input?.productId !== undefined) parts.push(eq(niscClientSubscription.productId, input.productId));
    if (input?.productPlanId !== undefined)
        parts.push(eq(niscClientSubscription.productPlanId, input.productPlanId));
    if (input?.pricingModel !== undefined)
        parts.push(eq(niscClientSubscription.pricingModel, input.pricingModel));
    if (input?.status !== undefined) parts.push(eq(niscClientSubscription.status, input.status));
    if (input?.fromDate)
        parts.push(gte(niscClientSubscription.subscriptionDate, input.fromDate));
    if (input?.toDate) parts.push(lte(niscClientSubscription.subscriptionDate, input.toDate));
    return parts;
}

async function getTeamIdBySlug(slug: string) {
    const [row] = await db.select({ id: team.id }).from(team).where(eq(team.slug, slug)).limit(1);
    return row?.id ?? null;
}

const ZEEPO_TOKEN_USAGE_KIND_BY_PRODUCT: Record<string, string> = {
    [ZEEPO_AI_PRODUCT_ID]: ZEEPO_AI_USAGE_KIND,
    [ZEEPO_AI_AGENT_PRODUCT_ID]: ZEEPO_AGENT_USAGE_KIND,
};

function parseStoredTokenCredits(credits: string): number | null {
    const trimmed = credits.trim();
    if (!trimmed || trimmed.toLowerCase() === "unlimited") return null;
    const n = Number.parseFloat(trimmed);
    return Number.isFinite(n) ? n : null;
}

/** Remaining token balance for Zeepo AI and Zeepo AI Agent subscriptions. */
async function loadRemainingTokensBySubscriptionId(
    subs: { id: string; productId: string }[],
): Promise<Map<string, number | null>> {
    const zeepo = subs.filter((s) => s.productId in ZEEPO_TOKEN_USAGE_KIND_BY_PRODUCT);
    const result = new Map<string, number | null>();
    for (const sub of zeepo) result.set(sub.id, null);
    if (zeepo.length === 0) return result;

    const ids = zeepo.map((s) => s.id);
    const rows = await db
        .select({
            subscriptionId: niscClientSubscriptionUsage.subscriptionId,
            usageKind: niscClientSubscriptionUsage.usageKind,
            credits: niscClientSubscriptionUsage.credits,
        })
        .from(niscClientSubscriptionUsage)
        .where(
            and(
                inArray(niscClientSubscriptionUsage.subscriptionId, ids),
                inArray(niscClientSubscriptionUsage.usageKind, [
                    ZEEPO_AI_USAGE_KIND,
                    ZEEPO_AGENT_USAGE_KIND,
                ]),
            ),
        );

    const productById = new Map(zeepo.map((s) => [s.id, s.productId]));
    for (const row of rows) {
        const productId = productById.get(row.subscriptionId);
        if (!productId) continue;
        if (row.usageKind !== ZEEPO_TOKEN_USAGE_KIND_BY_PRODUCT[productId]) continue;
        const tokens = parseStoredTokenCredits(row.credits);
        if (tokens != null) result.set(row.subscriptionId, tokens);
    }
    return result;
}

async function isTeamMember(teamId: string, userId: string) {
    const [m] = await db
        .select({ id: teamMember.id })
        .from(teamMember)
        .where(and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)))
        .limit(1);
    if (m) return true;
    const [owned] = await db
        .select({ id: team.id })
        .from(team)
        .where(and(eq(team.id, teamId), eq(team.createdById, userId)))
        .limit(1);
    return !!owned;
}

const isAgencyUserRole = (role: string | null | undefined) =>
    ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"].includes(role ?? "");

const isAgencySuperAdminRole = (role: string | null | undefined) =>
    role === "AGENCY_SUPER_ADMIN";

async function getMemberTeamIds(userId: string) {
    const [memberships, owned] = await Promise.all([
        db
            .select({ teamId: teamMember.teamId })
            .from(teamMember)
            .where(eq(teamMember.userId, userId)),
        db.select({ teamId: team.id }).from(team).where(eq(team.createdById, userId)),
    ]);
    return [...new Set([...memberships, ...owned].map((row) => row.teamId))];
}

async function buildSubscriptionReadScope(userId: string, role: string | null | undefined) {
    if (isAgencyUserRole(role)) return undefined;
    const memberTeamIds = await getMemberTeamIds(userId);
    const clauses: SQL[] = [eq(niscClientSubscription.userId, userId)];
    if (memberTeamIds.length > 0) {
        clauses.push(inArray(niscClientSubscription.teamId, memberTeamIds));
    }
    return clauses.length === 1 ? clauses[0] : or(...clauses);
}

async function canReadSubscription(
    subscription: { userId?: string | null; teamId?: string | null },
    userId: string,
    role: string | null | undefined,
) {
    if (isAgencyUserRole(role)) return true;
    if (subscription.userId === userId) return true;
    if (!subscription.teamId) return false;
    if (await isTeamMember(subscription.teamId, userId)) return true;
    const [ownedTeam] = await db
        .select({ id: team.id })
        .from(team)
        .where(and(eq(team.id, subscription.teamId), eq(team.createdById, userId)))
        .limit(1);
    return !!ownedTeam;
}

async function canAssignTeamSubscription(params: {
    teamId: string;
    userId: string;
    role: string | null | undefined;
}) {
    if (isAgencyUserRole(params.role)) return true;
    return isTeamMember(params.teamId, params.userId);
}

function canMutateSubscription(
    subscription: { userId?: string | null; recordedBy?: string | null },
    userId: string,
    role: string | null | undefined,
) {
    if (isAgencyUserRole(role)) return true;
    return subscription.userId === userId || subscription.recordedBy === userId;
}

async function assertTeamSlugMatchesSubscription(
    subscription: { teamId?: string | null },
    teamSlug: string | undefined,
    userId: string,
    role: string | null | undefined,
) {
    if (!teamSlug) return;
    const slugTeamId = await getTeamIdBySlug(teamSlug);
    if (!slugTeamId) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found" });
    }
    if (!isAgencyUserRole(role) && !(await isTeamMember(slugTeamId, userId))) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this team",
        });
    }
    if (subscription.teamId !== slugTeamId) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this subscription",
        });
    }
}

async function loadSubscriptionForUpgrade(params: {
    subscriptionId: string;
    teamSlug?: string;
    userId: string;
    role: string | null | undefined;
}) {
    const sub = await db.query.niscClientSubscription.findFirst({
        where: eq(niscClientSubscription.id, params.subscriptionId),
        with: {
            product: true,
            productPlan: true,
        },
    });
    if (!sub) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
    }
    const canRead = await canReadSubscription(sub, params.userId, params.role);
    if (!canRead) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this subscription",
        });
    }
    await assertTeamSlugMatchesSubscription(sub, params.teamSlug, params.userId, params.role);
    return sub;
}

async function findLinkedNiscSubscriptionIdByPlesk(params: {
	pleskSubscriptionId: string | number;
	domain?: string | null;
}): Promise<string | null> {
	const idStr = String(params.pleskSubscriptionId).trim();
	const [direct] = await db
		.select({ id: niscClientSubscription.id })
		.from(niscClientSubscription)
		.where(
			or(
				eq(niscClientSubscription.pleskFilterId, idStr),
				sql`(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${idStr}`,
			),
		)
		.limit(1);
	if (direct) return direct.id;

	const [viaHosting] = await db
		.select({ id: niscClientSubscription.id })
		.from(niscClientSubscription)
		.innerJoin(
			hostingSubscription,
			eq(niscClientSubscription.hostingSubscriptionId, hostingSubscription.id),
		)
		.where(eq(hostingSubscription.pleskFilterId, idStr))
		.limit(1);
	if (viaHosting) return viaHosting.id;

	const domainNorm = params.domain
		?.trim()
		.toLowerCase()
		.replace(/^www\./, "")
		.replace(/\.$/, "");
	if (!domainNorm) return null;

	const [byDomain] = await db
		.select({ id: niscClientSubscription.id })
		.from(niscClientSubscription)
		.where(
			or(
				sql`lower(regexp_replace(coalesce(${niscClientSubscription.primaryDomain}, ''), '^www\\.', '')) = ${domainNorm}`,
				sql`lower(regexp_replace(coalesce(${niscClientSubscription.name}, ''), '^www\\.', '')) = ${domainNorm}`,
			),
		)
		.limit(1);
	return byDomain?.id ?? null;
}

function isCatalogUpgradeableStatus(status: string): boolean {
    return status === "ACTIVE" || status === "PENDING" || status === "EXPIRED" || status === "SUSPENDED";
}

const HOSTING_CATALOG_SERVICE_TYPES = new Set([
    "web_hosting",
    "website_hosting",
    "email_hosting",
    "wordpress_hosting",
]);

function parseProductFeatureCatalog(raw: unknown): Array<{
    key: string;
    label: string;
    description?: string;
}> {
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const rec = item as Record<string, unknown>;
        if (typeof rec.key !== "string" || typeof rec.label !== "string") return [];
        return [
            {
                key: rec.key,
                label: rec.label,
                ...(typeof rec.description === "string" ? { description: rec.description } : {}),
            },
        ];
    });
}

function resolvePlanFeatureRows(
    productFeatures: Array<{ key: string; label: string; description?: string }>,
    planFeatures: unknown,
): Array<{
    key: string;
    label: string;
    description?: string;
    available: boolean;
    value: string | null;
}> {
    const declared = new Map<string, { available: boolean; valueOverride?: string | null }>();
    if (Array.isArray(planFeatures)) {
        for (const item of planFeatures) {
            if (!item || typeof item !== "object") continue;
            const rec = item as Record<string, unknown>;
            if (typeof rec.key !== "string") continue;
            declared.set(rec.key, {
                available: Boolean(rec.available),
                valueOverride: typeof rec.valueOverride === "string" ? rec.valueOverride : null,
            });
        }
    }
    return productFeatures.map((feature) => {
        const match = declared.get(feature.key);
        return {
            key: feature.key,
            label: feature.label,
            ...(feature.description ? { description: feature.description } : {}),
            available: Boolean(match?.available),
            value: match?.valueOverride ?? null,
        };
    });
}

async function buildListUpgradePlansResult(
    sub: Awaited<ReturnType<typeof loadSubscriptionForUpgrade>>,
): Promise<z.infer<typeof listUpgradePlansOutputSchema>> {
    const catalogPlans = await db
        .select()
        .from(niscProductPlan)
        .where(
            and(
                eq(niscProductPlan.productId, sub.productId),
                eq(niscProductPlan.isActive, true),
            ),
        );

    const serviceType = oneRelation(sub.product)?.serviceType ?? "";
    const webspaceId = getPleskWebspaceId(sub);
    const requiresPleskSwitch =
        PLESK_UPGRADE_SERVICE_TYPES.has(serviceType) && webspaceId != null;
    const currentCatalogPlan = await resolveCurrentCatalogPlanFromDb(catalogPlans, sub);
    const resolvedCurrentPlan = currentCatalogPlan
        ? catalogPlans.find((plan) => plan.id === currentCatalogPlan.id) ?? sub.productPlan
        : sub.productPlan;

    const empty = (reason: string): z.infer<typeof listUpgradePlansOutputSchema> => ({
        upgradeable: false,
        reason,
        currentPlan: resolvedCurrentPlan
            ? {
                    id: oneRelation(resolvedCurrentPlan).id,
                    name: oneRelation(resolvedCurrentPlan).name,
                    price: oneRelation(resolvedCurrentPlan).price ?? null,
                    currency: oneRelation(resolvedCurrentPlan).currency ?? null,
                    billingCycle: coerceEnumOrNull(oneRelation(resolvedCurrentPlan).billingCycle, billingCycleSchema.options),
                }
            : null,
        currentPrice: sub.agreedPrice ?? oneRelation(resolvedCurrentPlan)?.price ?? null,
        currentCurrency: sub.agreedCurrency ?? oneRelation(resolvedCurrentPlan)?.currency ?? null,
        currentPlanId: currentCatalogPlan?.id ?? sub.productPlanId ?? null,
        minSortOrder: currentCatalogPlan?.sortOrder ?? -1,
        productId: sub.productId,
        productName: oneRelation(sub.product)?.name ?? "",
        teamId: sub.teamId ?? null,
        primaryDomain: sub.primaryDomain ?? null,
        requiresPleskSwitch: false,
        plans: [],
    });

    if (sub.billingCycle === "ONE_TIME") {
        return empty("One-time services cannot be upgraded");
    }
    if (!isCatalogUpgradeableStatus(sub.status)) {
        return empty("This subscription status cannot be upgraded");
    }
    if (NON_CATALOG_UPGRADE_SERVICE_TYPES.has(serviceType)) {
        return empty("This service uses a separate upgrade flow");
    }

    const plans = catalogPlans
        .filter((plan) => !plan.hidden)
        .filter((plan) => isHigherCatalogPlan(toCatalogPlanIdentity(plan), currentCatalogPlan))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((plan) => ({
            id: plan.id,
            name: plan.name,
            description: plan.description ?? null,
            price: plan.price ?? null,
            currency: plan.currency ?? null,
            billingCycle: coerceEnumOrNull(plan.billingCycle, billingCycleSchema.options),
            pricingModel: pricingModelSchema.safeParse(plan.pricingModel).success
                ? (plan.pricingModel as z.infer<typeof pricingModelSchema>)
                : "FIXED",
            isPopular: Boolean(plan.isPopular),
            isRecommended: Boolean(plan.isRecommended),
        }));

    return {
        upgradeable: plans.length > 0,
        reason: plans.length > 0 ? null : "Already on the highest plan",
        currentPlan: resolvedCurrentPlan
            ? {
                    id: oneRelation(resolvedCurrentPlan).id,
                    name: oneRelation(resolvedCurrentPlan).name,
                    price: oneRelation(resolvedCurrentPlan).price ?? null,
                    currency: oneRelation(resolvedCurrentPlan).currency ?? null,
                    billingCycle: coerceEnumOrNull(oneRelation(resolvedCurrentPlan).billingCycle, billingCycleSchema.options),
                }
            : null,
        currentPrice: sub.agreedPrice ?? oneRelation(resolvedCurrentPlan)?.price ?? null,
        currentCurrency: sub.agreedCurrency ?? oneRelation(resolvedCurrentPlan)?.currency ?? null,
        currentPlanId: currentCatalogPlan?.id ?? sub.productPlanId ?? null,
        minSortOrder: currentCatalogPlan?.sortOrder ?? -1,
        productId: sub.productId,
        productName: oneRelation(sub.product)?.name ?? "",
        teamId: sub.teamId ?? null,
        primaryDomain: sub.primaryDomain ?? null,
        requiresPleskSwitch,
        plans,
    };
}

function emptyUpgradePlansByPlesk(
    reason: string,
): z.infer<typeof listUpgradePlansByPleskOutputSchema> {
    return {
        subscriptionId: null,
        upgradeable: false,
        reason,
        currentPlan: null,
        currentPrice: null,
        currentCurrency: null,
        currentPlanId: null,
        minSortOrder: -1,
        productId: "",
        productName: "",
        teamId: null,
        primaryDomain: null,
        requiresPleskSwitch: false,
        plans: [],
    };
}

// ============================================================================
// ROUTER
// ============================================================================

export const clientSubscriptionsRouter = router({
    // ── Subscriptions ─────────────────────────────────────────────────────────

    /** List subscriptions with optional filters */
    getAll: protectedProcedure
        .input(getSubscriptionsInputSchema.optional())
        .output(z.array(subscriptionOutputSchema))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const filters = buildListSubscriptionFilters(input);
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            if (readScope) filters.push(readScope);
            const subs = await db
                .select()
                .from(niscClientSubscription)
                .where(filters.length ? and(...filters) : sql`true`)
                .orderBy(desc(niscClientSubscription.createdAt))
                .limit(input?.limit ?? 50)
                .offset(input?.offset ?? 0);

            return subs.map(mapSubscription);
        }),

    /** List subscriptions for agency UI with product/plan/team/user names. Optional productFilter: "hosting" restricts to products whose name contains "hosting". */
    listForAgency: protectedProcedure
        .input(
            z
                .object({
                    limit: z.number().int().min(1).max(200).default(100),
                    offset: z.number().int().min(0).default(0),
                    search: z.string().optional(),
                    productFilter: z.enum(["hosting"]).optional(),
                    teamId: z.string().uuid().optional(),
                    unassignedOnly: z.boolean().optional(),
                })
                .optional()
        )
        .output(
            z.array(
                subscriptionOutputSchema.extend({
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    teamName: z.string().nullable(),
                    userName: z.string().nullable(),
                    remainingTokens: z.number().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            let productIdFilter: string[] | undefined;
            if (input?.productFilter === "hosting") {
                const hostingProducts = await db
                    .select({ id: niscProduct.id })
                    .from(niscProduct)
                    .where(and(eq(niscProduct.isActive, true), ilike(niscProduct.name, "%hosting%")));
                const ids = hostingProducts.map((p) => p.id);
                if (ids.length === 0) return [];
                productIdFilter = ids;
            }

            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const whereParts: SQL[] = [];
            if (productIdFilter) whereParts.push(inArray(niscClientSubscription.productId, productIdFilter));
            if (readScope) whereParts.push(readScope);
            if (input?.unassignedOnly) {
                whereParts.push(isNull(niscClientSubscription.teamId));
            } else if (input?.teamId) {
                whereParts.push(eq(niscClientSubscription.teamId, input.teamId));
            }

            const subs = await db.query.niscClientSubscription.findMany({
                where: whereParts.length ? and(...whereParts) : undefined,
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                limit: input?.limit ?? 100,
                offset: input?.offset ?? 0,
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                    team: { columns: { name: true } },
                },
            });

            const userIds = [...new Set(subs.map((s) => s.userId).filter(Boolean))] as string[];
            const users =
                userIds.length > 0
                    ? await db
                          .select({
                              id: userTable.id,
                              name: userTable.name,
                              email: userTable.email,
                          })
                          .from(userTable)
                          .where(inArray(userTable.id, userIds))
                    : [];
            const userMap = new Map(users.map((u) => [u.id, u.name ?? u.email ?? u.id]));
            const remainingTokens = await loadRemainingTokensBySubscriptionId(subs);

            return subs.map((sub) => {
                const mapped = mapSubscription(sub);
                const userName = sub.userId ? userMap.get(sub.userId) ?? null : null;
                const teamName = oneRelation(sub.team)?.name ?? null;
                return {
                    ...mapped,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionName: sub.name ?? null,
                    teamName,
                    userName,
                    remainingTokens: remainingTokens.get(sub.id) ?? null,
                };
            });
        }),

    /** List hosting subscriptions for a team (customer view). teamSlug is the route slug; returns only subscriptions for products named "web hosting" or "website hosting" (case-insensitive). Caller must be a member of the team. */
    listForTeamHosting: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    /** Plesk subscription id for detail URL; use this for links when present. */
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const hostingProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            ilike(niscProduct.name, "%web hosting%"),
                            ilike(niscProduct.name, "%website hosting%"),
                        ),
                    ),
                );
            const productIds = hostingProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List email hosting subscriptions for a team (customer view). Same as listForTeamHosting but for products named "email hosting" (case-insensitive). */
    listForTeamEmailHosting: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const emailHostingProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(and(eq(niscProduct.isActive, true), ilike(niscProduct.name, "%email hosting%")));
            const productIds = emailHostingProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List WordPress hosting subscriptions for a team (customer view). Same as listForTeamHosting but for products named "wordpress hosting" or "wordpress managed" (case-insensitive). */
    listForTeamWordPress: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    wordpressInstallationId: z.string().nullable(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const wordpressProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            ilike(niscProduct.name, "%wordpress hosting%"),
                            ilike(niscProduct.name, "%wordpress managed%"),
                        ),
                    ),
                );
            const productIds = wordpressProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                let wordpressId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs) {
                    if (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number") {
                        pleskId = String(refs.pleskSubscriptionId);
                    }
                    if (typeof refs.wordpressInstallationId === "string" || typeof refs.wordpressInstallationId === "number") {
                        wordpressId = String(refs.wordpressInstallationId);
                    }
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    wordpressInstallationId: wordpressId,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /**
     * List Nisc Email Marketing subscriptions for a team (customer view). Matches products whose name
     * contains "nisc email marketing" or "email marketing" (case-insensitive), same criteria as
     * products.getNiscEmailMarketingPlansForPricing. Caller must be a member of the team.
     */
    listForTeamNiscEmailMarketing: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                }),
            ),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const emProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            ilike(niscProduct.name, "%nisc email marketing%"),
                            ilike(niscProduct.name, "%email marketing%"),
                        ),
                    ),
                );
            const productIds = emProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List Creatives & Design subscriptions for a team (customer view). Same auth as listForTeamNiscEmailMarketing. */
    listForTeamCreativesDesign: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                }),
            ),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const creativesProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            eq(niscProduct.id, CREATIVES_DESIGN_PRODUCT_ID),
                            ilike(niscProduct.name, "%creatives design%"),
                            ilike(niscProduct.name, "%creative design%"),
                            ilike(niscProduct.name, "%creative_design%"),
                            ilike(niscProduct.name, "%creatives_design%"),
                        ),
                    ),
                );
            const productIds = creativesProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List SEO Reports subscriptions for a team (customer view). Same auth as listForTeamNiscEmailMarketing. */
    listForTeamSeoReports: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                }),
            ),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const seoProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            eq(niscProduct.id, NISC_SEO_REPORTS_PRODUCT_ID),
                            ilike(niscProduct.name, "%seo report%"),
                            ilike(niscProduct.name, "%seo%"),
                        ),
                    ),
                );
            const productIds = seoProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List domain subscriptions for a team (customer view). Returns subscriptions for products whose name contains "domains" (case-insensitive). Caller must be a member of the team. */
    listForTeamDomains: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    pleskSubscriptionId: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    status: subscriptionStatusSchema,
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    primaryDomain: z.string().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const domainProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(and(eq(niscProduct.isActive, true), domainProductSqlFilter()));
            const productIds = domainProducts.map((p) => p.id);
            if (productIds.length === 0) return [];

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    name: true,
                    status: true,
                    subscriptionDate: true,
                    expiryDate: true,
                    primaryDomain: true,
                    serviceRefs: true,
                    pleskFilterId: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            return subs.map((sub) => {
                let pleskId: string | null = null;
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && (typeof refs.pleskSubscriptionId === "string" || typeof refs.pleskSubscriptionId === "number")) {
                    pleskId = String(refs.pleskSubscriptionId);
                }
                if (!pleskId && sub.pleskFilterId) pleskId = sub.pleskFilterId;
                return {
                    id: sub.id,
                    pleskSubscriptionId: pleskId,
                    subscriptionName: sub.name ?? null,
                    status: sub.status as SubscriptionStatus,
                    productName: oneRelation(sub.product).name,
                    productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                    subscriptionDate: sub.subscriptionDate,
                    expiryDate: sub.expiryDate,
                    primaryDomain: sub.primaryDomain,
                };
            });
        }),

    /** List all NiscClientSubscription for a team (customer dashboard). Same auth as listForTeamDomains; returns all products. */
    listForTeam: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    productId: z.string(),
                    productName: z.string(),
                    productPlanName: z.string().nullable(),
                    subscriptionName: z.string().nullable(),
                    subscriptionDate: z.date().nullable(),
                    nextRenewalDate: z.date().nullable(),
                    expiryDate: z.date().nullable(),
                    status: subscriptionStatusSchema,
                    billingCycle: billingCycleSchema.nullable(),
                    progressPercent: z.number().int().nullable(),
                    progressStatus: progressStatusSchema.nullable(),
                    remainingTokens: z.number().nullable(),
                })
            )
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const subs = await db.query.niscClientSubscription.findMany({
                where: eq(niscClientSubscription.teamId, teamId),
                orderBy: (s, { desc: d }) => [d(s.createdAt)],
                columns: {
                    id: true,
                    productId: true,
                    status: true,
                    subscriptionDate: true,
                    nextRenewalDate: true,
                    expiryDate: true,
                    name: true,
                    billingCycle: true,
                    progressPercent: true,
                    progressStatus: true,
                },
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });

            const remainingTokens = await loadRemainingTokensBySubscriptionId(subs);

            return subs.map((sub) => ({
                id: sub.id,
                productId: sub.productId,
                productName: oneRelation(sub.product).name,
                productPlanName: oneRelation(sub.productPlan)?.name ?? null,
                subscriptionName: sub.name ?? null,
                subscriptionDate: sub.subscriptionDate,
                nextRenewalDate: sub.nextRenewalDate,
                expiryDate: sub.expiryDate,
                status: sub.status as SubscriptionStatus,
                billingCycle: coerceEnumOrNull(sub.billingCycle, billingCycleSchema.options),
                progressPercent:
                    typeof sub.progressPercent === "number" ? sub.progressPercent : null,
                progressStatus: coerceEnumOrNull(sub.progressStatus, progressStatusSchema.options),
                remainingTokens: remainingTokens.get(sub.id) ?? null,
            }));
        }),

    /** Live domain metrics for a team (OpenProvider + KENIC), scoped to accessible domain subscriptions. */
    getTeamLiveDomainsSummary: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.object({
                total: z.number(),
                active: z.number(),
                expired: z.number(),
            }),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view domains",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            return getTeamLiveDomainsSummary(teamId);
        }),

    /** Subscription status counts for a team from NiscClientSubscription. */
    getTeamSubscriptionSummary: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.object({
                total: z.number(),
                active: z.number(),
                other: z.number(),
            }),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const subs = await db.query.niscClientSubscription.findMany({
                where: eq(niscClientSubscription.teamId, teamId),
                columns: { status: true },
            });

            const total = subs.length;
            const active = subs.filter((sub) => sub.status === "ACTIVE").length;
            return { total, active, other: total - active };
        }),

    /** Web hosting subscription counts for a team from NiscClientSubscription. */
    getTeamHostingSummary: protectedProcedure
        .input(z.object({ teamSlug: z.string().min(1) }))
        .output(
            z.object({
                total: z.number(),
                active: z.number(),
                other: z.number(),
            }),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view hosting",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const hostingProducts = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(
                    and(
                        eq(niscProduct.isActive, true),
                        or(
                            ilike(niscProduct.name, "%web hosting%"),
                            ilike(niscProduct.name, "%website hosting%"),
                        ),
                    ),
                );
            const productIds = hostingProducts.map((p) => p.id);
            if (productIds.length === 0) {
                return { total: 0, active: 0, other: 0 };
            }

            const subs = await db.query.niscClientSubscription.findMany({
                where: and(
                    eq(niscClientSubscription.teamId, teamId),
                    inArray(niscClientSubscription.productId, productIds),
                ),
                columns: { status: true },
            });

            const total = subs.length;
            const active = subs.filter((sub) => sub.status === "ACTIVE").length;
            return { total, active, other: total - active };
        }),

    /** Get a single subscription by ID */
    getById: protectedProcedure
        .input(getSubscriptionByIdInputSchema)
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const sub = await db.query.niscClientSubscription.findFirst({
                where: eq(niscClientSubscription.id, input.id),
                with: {
                    product: true,
                    productPlan: true,
                    team: true,
                    ...(input.includeRenewals && {
                        renewals: { orderBy: (r, { desc: d }) => [d(r.renewalDate)] },
                    }),
                    ...(input.includeCommissions && {
                        commissionEntries: { orderBy: (c, { desc: d }) => [d(c.period)] },
                    }),
                },
            });

            if (!sub) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Subscription not found",
                });
            }

            const canRead = await canReadSubscription(sub, session.user.id, session.user.role);
            if (!canRead) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this subscription",
                });
            }

            if (input.teamSlug) {
                const slugTeamId = await getTeamIdBySlug(input.teamSlug);
                if (!slugTeamId) {
                    throw new TRPCError({
                        code: "NOT_FOUND",
                        message: "Team not found",
                    });
                }
                if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(slugTeamId, session.user.id))) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You do not have access to this team",
                    });
                }
                if (sub.teamId !== slugTeamId) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You do not have access to this subscription",
                    });
                }
            }

            let userName: string | null = null;
            if (sub.userId) {
                const [u] = await db
                    .select({ name: userTable.name, email: userTable.email })
                    .from(userTable)
                    .where(eq(userTable.id, sub.userId))
                    .limit(1);
                userName = u ? (u.name ?? u.email ?? null) : null;
            }

            const renewals = input.includeRenewals ? sub.renewals : undefined;
            const commissionEntries = input.includeCommissions
                ? sub.commissionEntries?.map(mapCommissionEntry)
                : undefined;

            return {
                ...mapSubscription(sub),
                product: sub.product,
                productPlan: sub.productPlan ?? null,
                team: sub.team ?? null,
                userName,
                ...(renewals && { renewals }),
                ...(commissionEntries && { commissionEntries }),
            };
        }),

    /** Resolve product ID for Domains checkout (matches seed-planless-services). */
    getDomainsProductId: protectedProcedure.query(async () => {
        return resolveActiveNiscProductId(NISC_DOMAINS_PRODUCT_ID);
    }),

    /** Resolve (and create if missing) the catch-all one-time services product. */
    getOneTimeServicesProductId: protectedProcedure.query(async () => {
        return ensureOneTimeServicesProduct();
    }),

    /** Resolve product ID for domain transfer (serviceType domain_transfer). Used for transfer checkout → createFromPayment. */
    getTransferProductId: protectedProcedure.query(async () => {
        const [product] = await db
            .select({ id: niscProduct.id, name: niscProduct.name })
            .from(niscProduct)
            .where(and(eq(niscProduct.isActive, true), eq(niscProduct.serviceType, "domain_transfer")))
            .limit(1);
        return product ? { id: product.id, name: product.name } : null;
    }),

    /** Get subscription by OpenProvider domain ID (for checking if domain already has a connected subscription). */
    getByOpenProviderId: protectedProcedure
        .input(z.object({ openProviderId: z.number().int().positive() }))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            const [sub] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.openProviderId, input.openProviderId))
                .limit(1);
            if (sub) {
                const canRead = await canReadSubscription(sub, session.user.id, session.user.role);
                if (!canRead) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You do not have access to this subscription",
                    });
                }
            }
            return sub ? mapSubscription(sub) : null;
        }),

    /** Return OpenProvider domain IDs that already have a subscription (for batch check on list). */
    getOpenProviderIdsWithSubscriptions: protectedProcedure
        .input(z.object({ openProviderIds: z.array(z.number().int()) }))
        .output(z.array(z.number().int()))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            if (input.openProviderIds.length === 0) return [];
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const whereParts: SQL[] = [inArray(niscClientSubscription.openProviderId, input.openProviderIds)];
            if (readScope) whereParts.push(readScope);
            const subs = await db
                .select({ openProviderId: niscClientSubscription.openProviderId })
                .from(niscClientSubscription)
                .where(and(...whereParts));
            return subs
                .map((s) => s.openProviderId)
                .filter((id): id is number => id != null);
        }),

    /** Check if a Plesk subscription id already has a linked NiscClientSubscription (serviceRefs.pleskSubscriptionId). */
    getHasLinkedSubscriptionByPleskId: protectedProcedure
        .input(z.object({ pleskSubscriptionId: z.union([z.string(), z.number()]) }))
        .output(z.object({ hasLinked: z.boolean() }))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            const idStr = String(input.pleskSubscriptionId);
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const [sub] = await db
                .select({ id: niscClientSubscription.id })
                .from(niscClientSubscription)
                .where(
                    and(
                        sql`(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${idStr}`,
                        readScope ?? sql`true`,
                    ),
                )
                .limit(1);
            return { hasLinked: !!sub };
        }),

    /** Resolve the nisc client subscription id linked to a Plesk webspace (hosting / email detail pages). */
    getLinkedIdByPleskId: protectedProcedure
        .input(
            z.object({
                pleskSubscriptionId: z.union([z.string(), z.number()]),
                teamSlug: z.string().optional(),
                domain: z.string().optional(),
            }),
        )
        .output(z.object({ subscriptionId: z.string().nullable() }))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            const subscriptionId = await findLinkedNiscSubscriptionIdByPlesk({
                pleskSubscriptionId: input.pleskSubscriptionId,
                domain: input.domain,
            });
            if (!subscriptionId) return { subscriptionId: null };
            const [row] = await db
                .select({
                    id: niscClientSubscription.id,
                    userId: niscClientSubscription.userId,
                    teamId: niscClientSubscription.teamId,
                })
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, subscriptionId))
                .limit(1);
            if (!row) return { subscriptionId: null };
            const teamId = input.teamSlug ? await getTeamIdBySlug(input.teamSlug) : null;
            const canRead = await canReadSubscription(row, session.user.id, session.user.role);
            if (canRead) return { subscriptionId: row.id };
            if (teamId && row.teamId === teamId && (await isTeamMember(teamId, session.user.id))) {
                return { subscriptionId: row.id };
            }
            if (row.teamId) {
                const [ownedTeam] = await db
                    .select({ id: team.id })
                    .from(team)
                    .where(and(eq(team.id, row.teamId), eq(team.createdById, session.user.id)))
                    .limit(1);
                if (ownedTeam) return { subscriptionId: row.id };
            }
            return { subscriptionId: null };
        }),

    /**
     * Plan and linked billing subscription for a hosting detail overview.
     * Plan falls back to the live Plesk service plan when no catalog plan is linked.
     */
    getHostingOverviewBilling: protectedProcedure
        .input(
            z.object({
                pleskSubscriptionId: z.union([z.string(), z.number()]),
                teamSlug: z.string().optional(),
                domain: z.string().optional(),
            }),
        )
        .output(
            z.object({
                planName: z.string().nullable(),
                subscription: z
                    .object({
                        id: z.string(),
                        status: subscriptionStatusSchema,
                        billingCycle: billingCycleSchema.nullable(),
                        expiryDate: z.date().nullable(),
                        nextRenewalDate: z.date().nullable(),
                        autoRenew: z.boolean(),
                        productName: z.string().nullable(),
                        planName: z.string().nullable(),
                        agreedPrice: z.string().nullable(),
                        agreedCurrency: z.string().nullable(),
                    })
                    .nullable(),
            }),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }

            const parsedId = Number.parseInt(String(input.pleskSubscriptionId).trim(), 10);
            const pleskPlan =
                Number.isFinite(parsedId) && parsedId > 0
                    ? await loadPleskWebspacePlan({ id: parsedId })
                    : input.domain?.trim()
                      ? await loadPleskWebspacePlan({ name: input.domain.trim() })
                      : null;
            const pleskPlanName = pleskPlan?.planName?.trim() || null;

            const subscriptionId = await findLinkedNiscSubscriptionIdByPlesk({
                pleskSubscriptionId: input.pleskSubscriptionId,
                domain: input.domain,
            });
            if (!subscriptionId) {
                return { planName: pleskPlanName, subscription: null };
            }

            const sub = await db.query.niscClientSubscription.findFirst({
                where: eq(niscClientSubscription.id, subscriptionId),
                with: {
                    product: true,
                    productPlan: true,
                },
            });
            if (!sub) {
                return { planName: pleskPlanName, subscription: null };
            }

            const canRead = await canReadSubscription(sub, session.user.id, session.user.role);
            if (!canRead) {
                return { planName: pleskPlanName, subscription: null };
            }
            if (input.teamSlug) {
                const slugTeamId = await getTeamIdBySlug(input.teamSlug);
                if (!slugTeamId || sub.teamId !== slugTeamId) {
                    return { planName: pleskPlanName, subscription: null };
                }
            }

            const statusParsed = subscriptionStatusSchema.safeParse(sub.status);
            const catalogPlanName = oneRelation(sub.productPlan)?.name?.trim() || null;
            const productName = oneRelation(sub.product)?.name?.trim() || null;
            const displayPlan =
                catalogPlanName && productName && productName !== catalogPlanName
                    ? `${productName} · ${catalogPlanName}`
                    : catalogPlanName ?? productName ?? pleskPlanName;
            return {
                planName: displayPlan,
                subscription: {
                    id: sub.id,
                    status: statusParsed.success ? statusParsed.data : "PENDING",
                    billingCycle: coerceEnumOrNull(sub.billingCycle, billingCycleSchema.options),
                    expiryDate: sub.expiryDate ?? null,
                    nextRenewalDate: sub.nextRenewalDate ?? null,
                    autoRenew: Boolean(sub.autoRenew),
                    productName,
                    planName: catalogPlanName,
                    agreedPrice: sub.agreedPrice?.trim() || null,
                    agreedCurrency: sub.agreedCurrency?.trim() || null,
                },
            };
        }),

    /**
     * Live Plesk plan for a webspace, matched to catalog plans.
     * When productId is omitted, all hosting catalog products/plans/features are returned.
     */
    matchCatalogPlanForPleskWebspace: protectedProcedure
        .input(
            z.object({
                pleskSubscriptionId: z.union([z.string(), z.number()]).optional(),
                domain: z.string().optional(),
                productId: z.string().min(1).optional(),
            }).refine(
                (value) =>
                    String(value.pleskSubscriptionId ?? "").trim() !== "" ||
                    Boolean(value.domain?.trim()),
                { message: "pleskSubscriptionId or domain is required" },
            ),
        )
        .output(matchCatalogPlanOutputSchema)
        .query(async ({ input }) => {
            const parsedId = Number.parseInt(String(input.pleskSubscriptionId ?? "").trim(), 10);
            const domain = input.domain
                ?.trim()
                .toLowerCase()
                .replace(/^www\./, "")
                .replace(/\.$/, "");

            const products = input.productId
                ? await db
                    .select()
                    .from(niscProduct)
                    .where(and(eq(niscProduct.id, input.productId), eq(niscProduct.hidden, false)))
                    .limit(1)
                : (await db
                    .select()
                    .from(niscProduct)
                    .where(and(eq(niscProduct.isActive, true), eq(niscProduct.hidden, false))))
                    .filter(
                        (product) =>
                            HOSTING_CATALOG_SERVICE_TYPES.has(product.serviceType) ||
                            /hosting/i.test(product.name),
                    );

            if (input.productId && products.length === 0) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
            }

            const productIds = products.map((product) => product.id);
            const catalogPlans = productIds.length
                ? await db
                    .select()
                    .from(niscProductPlan)
                    .where(
                        and(
                            inArray(niscProductPlan.productId, productIds),
                            eq(niscProductPlan.isActive, true),
                            eq(niscProductPlan.hidden, false),
                        ),
                    )
                    .orderBy(niscProductPlan.sortOrder)
                : [];

            const plesk = await loadPleskWebspacePlan({
                ...(Number.isFinite(parsedId) && parsedId > 0 ? { id: parsedId } : {}),
                ...(domain ? { name: domain } : {}),
            });
            const matched = plesk
                ? matchCatalogPlanByServiceDetails(
                    catalogPlans.map((plan) => ({
                        id: plan.id,
                        name: plan.name,
                        sortOrder: plan.sortOrder,
                        billingCycle: plan.billingCycle,
                        pleskServicePlanId: plan.pleskServicePlanId,
                        pleskFilterId: plan.pleskFilterId,
                    })),
                    {
                        pleskPlanId: plesk.planId,
                        pleskPlanGuid: plesk.planGuid,
                        pleskPlanName: plesk.planName,
                    },
                )
                : null;
            const matchedPlan = matched
                ? catalogPlans.find((plan) => plan.id === matched.id) ?? null
                : null;

            const productsOut = products.map((product) => {
                const productFeatures = parseProductFeatureCatalog(product.features);
                const plans = catalogPlans
                    .filter((plan) => plan.productId === product.id)
                    .map((plan) => ({
                        id: plan.id,
                        name: plan.name,
                        price: plan.price ?? null,
                        currency: plan.currency ?? null,
                        billingCycle: plan.billingCycle ?? null,
                        sortOrder: plan.sortOrder,
                        features: resolvePlanFeatureRows(productFeatures, plan.planFeatures),
                    }));
                return {
                    id: product.id,
                    name: product.name,
                    serviceType: product.serviceType,
                    features: productFeatures,
                    plans,
                };
            });

            const selectedProduct =
                productsOut.find((product) => product.id === matchedPlan?.productId) ??
                productsOut[0] ??
                null;

            return {
                plesk: plesk
                    ? {
                            planId: plesk.planId,
                            planGuid: plesk.planGuid,
                            planName: plesk.planName,
                        }
                    : null,
                matchedProductId: matchedPlan?.productId ?? null,
                matchedPlanId: matchedPlan?.id ?? null,
                products: productsOut,
                plans: (selectedProduct?.plans ?? []).map((plan) => ({
                    id: plan.id,
                    name: plan.name,
                    price: plan.price,
                    currency: plan.currency,
                    billingCycle: plan.billingCycle,
                    sortOrder: plan.sortOrder,
                })),
            };
        }),

    /** Resolve the nisc client subscription id linked to a WordPress Toolkit installation. */
    getLinkedIdByWpInstallationId: protectedProcedure
        .input(z.object({ installationId: z.number().int().positive() }))
        .output(z.object({ subscriptionId: z.string().nullable() }))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const [sub] = await db
                .select({ id: niscClientSubscription.id })
                .from(niscClientSubscription)
                .where(
                    and(
                        eq(niscClientSubscription.wpInstallationId, input.installationId),
                        readScope ?? sql`true`,
                    ),
                )
                .limit(1);
            return { subscriptionId: sub?.id ?? null };
        }),

    /** Return Plesk subscription ids that already have a linked NiscClientSubscription (for batch check on hosting list). */
    getPleskSubscriptionIdsWithLinkedSubscription: protectedProcedure
        .input(z.object({ pleskSubscriptionIds: z.array(z.union([z.string(), z.number()])) }))
        .output(z.array(z.string()))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            if (input.pleskSubscriptionIds.length === 0) return [];
            const idStrs = [...new Set(input.pleskSubscriptionIds.map((id) => String(id)))];
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const subs = await db
                .select({ serviceRefs: niscClientSubscription.serviceRefs })
                .from(niscClientSubscription)
                .where(and(or(...idStrs.map((id) => sql`(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${id}`)), readScope ?? sql`true`));
            const found = new Set<string>();
            for (const sub of subs) {
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && typeof refs.pleskSubscriptionId === "string") {
                    found.add(refs.pleskSubscriptionId);
                }
            }
            return idStrs.filter((id) => found.has(id));
        }),

    /** Linked Nisc customers for Plesk hosting ids (agency hosting list: team, user, expiry). */
    getLinkedHostingCustomersByPleskIds: protectedProcedure
        .input(z.object({ pleskSubscriptionIds: z.array(z.union([z.string(), z.number()])) }))
        .output(
            z.array(
                z.object({
                    pleskSubscriptionId: z.string(),
                    teamName: z.string().nullable(),
                    userName: z.string().nullable(),
                    expiryDate: z.date().nullable(),
                    planName: z.string().nullable(),
                }),
            ),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            if (input.pleskSubscriptionIds.length === 0) return [];
            const idStrs = [...new Set(input.pleskSubscriptionIds.map((id) => String(id)))];
            const idSet = new Set(idStrs);
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const subs = await db
                .select({
                    serviceRefs: niscClientSubscription.serviceRefs,
                    expiryDate: niscClientSubscription.expiryDate,
                    userId: niscClientSubscription.userId,
                    teamName: team.name,
                    planName: niscProductPlan.name,
                    createdAt: niscClientSubscription.createdAt,
                })
                .from(niscClientSubscription)
                .leftJoin(team, eq(niscClientSubscription.teamId, team.id))
                .leftJoin(
                    niscProductPlan,
                    eq(niscProductPlan.id, niscClientSubscription.productPlanId),
                )
                .where(
                    and(
                        or(
                            ...idStrs.map(
                                (id) => sql`(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${id}`,
                            ),
                        ),
                        readScope ?? sql`true`,
                    ),
                )
                .orderBy(desc(niscClientSubscription.createdAt));

            const userIds = [...new Set(subs.map((s) => s.userId).filter(Boolean))] as string[];
            const users =
                userIds.length > 0
                    ? await db
                          .select({
                              id: userTable.id,
                              name: userTable.name,
                              email: userTable.email,
                          })
                          .from(userTable)
                          .where(inArray(userTable.id, userIds))
                    : [];
            const userMap = new Map(users.map((u) => [u.id, u.name ?? u.email ?? u.id]));

            const byPleskId = new Map<
                string,
                {
                    pleskSubscriptionId: string;
                    teamName: string | null;
                    userName: string | null;
                    expiryDate: Date | null;
                    planName: string | null;
                }
            >();
            for (const sub of subs) {
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                const rawId = refs?.pleskSubscriptionId;
                const pleskId = rawId == null ? "" : String(rawId);
                if (!pleskId || !idSet.has(pleskId) || byPleskId.has(pleskId)) continue;
                byPleskId.set(pleskId, {
                    pleskSubscriptionId: pleskId,
                    teamName: sub.teamName ?? null,
                    userName: sub.userId ? userMap.get(sub.userId) ?? null : null,
                    expiryDate: sub.expiryDate ?? null,
                    planName: sub.planName ?? null,
                });
            }
            return [...byPleskId.values()];
        }),

    /** Check if a Hivelocity device id already has a linked NiscClientSubscription (serviceRefs.hivelocityDeviceId). */
    getHasLinkedSubscriptionByHivelocityDeviceId: protectedProcedure
        .input(z.object({ hivelocityDeviceId: z.union([z.string(), z.number()]) }))
        .output(
            z.object({
                hasLinked: z.boolean(),
                subscriptionId: z.string().nullable(),
                status: subscriptionStatusSchema.nullable(),
            }),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            const idStr = String(input.hivelocityDeviceId);
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const [sub] = await db
                .select({
                    id: niscClientSubscription.id,
                    status: niscClientSubscription.status,
                })
                .from(niscClientSubscription)
                .where(
                    and(
                        sql`(${niscClientSubscription.serviceRefs}->>'hivelocityDeviceId') = ${idStr}`,
                        readScope ?? sql`true`,
                    ),
                )
                .limit(1);
            const parsedStatus = subscriptionStatusSchema.safeParse(sub?.status);
            return {
                hasLinked: !!sub,
                subscriptionId: sub?.id ?? null,
                status: parsedStatus.success ? parsedStatus.data : null,
            };
        }),

    /** Return Hivelocity device ids that already have a linked NiscClientSubscription (for batch check on list views). */
    getHivelocityDeviceIdsWithLinkedSubscription: protectedProcedure
        .input(z.object({ hivelocityDeviceIds: z.array(z.union([z.string(), z.number()])) }))
        .output(z.array(z.string()))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view subscriptions",
                });
            }
            if (input.hivelocityDeviceIds.length === 0) return [];
            const idStrs = [...new Set(input.hivelocityDeviceIds.map((id) => String(id)))];
            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const subs = await db
                .select({ serviceRefs: niscClientSubscription.serviceRefs })
                .from(niscClientSubscription)
                .where(and(or(...idStrs.map((id) => sql`(${niscClientSubscription.serviceRefs}->>'hivelocityDeviceId') = ${id}`)), readScope ?? sql`true`));
            const found = new Set<string>();
            for (const sub of subs) {
                const refs = sub.serviceRefs as Record<string, unknown> | null;
                if (refs && typeof refs.hivelocityDeviceId === "string") {
                    found.add(refs.hivelocityDeviceId);
                }
            }
            return idStrs.filter((id) => found.has(id));
        }),

    /** Get active media buying product and its active plans for subscription creation. */
    getMediaBuyingProductForSubscription: protectedProcedure
        .output(mediaBuyingProductOutputSchema.nullable())
        .query(async () => {
            const product = await db.query.niscProduct.findFirst({
                where: and(
                    eq(niscProduct.isActive, true),
                    eq(niscProduct.hidden, false),
                    or(
                        eq(niscProduct.id, NISC_MEDIA_BUYING_PRODUCT_ID),
                        ilike(niscProduct.name, "%media buying%"),
                    ),
                ),
                with: {
                    plans: {
                        where: and(eq(niscProductPlan.isActive, true), eq(niscProductPlan.hidden, false)),
                        orderBy: (plan, { asc: a }) => [a(plan.sortOrder), a(plan.createdAt)],
                    },
                },
            });

            if (!product) return null;

            return {
                id: product.id,
                name: product.name,
                plans: (product.plans ?? []).map((plan) => ({
                    id: plan.id,
                    name: plan.name,
                    pricingModel: plan.pricingModel as "FIXED" | "COMMISSION",
                    billingCycle: (plan.billingCycle as z.infer<typeof billingCycleSchema> | null) ?? null,
                    price: plan.price ?? null,
                    currency: plan.currency ?? null,
                    agreedCommissionRate:
                        plan.commissionRate != null ? Number(plan.commissionRate) : null,
                    agreedCommissionBase: plan.commissionBase ?? null,
                })),
            };
        }),

    /** Check whether an ad account already has a linked media buying subscription. */
    getLinkedMediaBuyingSubscriptionByAdAccount: protectedProcedure
        .input(adAccountLinkLookupInputSchema)
        .output(adAccountLinkLookupOutputSchema)
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view linked subscriptions",
                });
            }

            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const [row] = await db
                .select({
                    id: niscClientSubscription.id,
                    teamId: niscClientSubscription.teamId,
                    teamName: team.name,
                })
                .from(niscClientSubscription)
                .leftJoin(team, eq(team.id, niscClientSubscription.teamId))
                .where(
                    and(
                        sql`(${niscClientSubscription.serviceRefs}->>'adPlatform') = ${input.platform}`,
                        sql`(${niscClientSubscription.serviceRefs}->>'adAccountId') = ${input.accountId}`,
                        readScope ?? sql`true`,
                    ),
                )
                .limit(1);

            return {
                hasLinkedSubscription: !!row,
                subscriptionId: row?.id ?? null,
                teamId: row?.teamId ?? null,
                teamName: row?.teamName ?? null,
            };
        }),

    /** Create a team-linked media buying subscription for a specific ad account. */
    createMediaBuyingSubscription: protectedProcedure
        .input(createMediaBuyingSubscriptionInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to create subscriptions",
                });
            }

            const hasTeamAccess = await canAssignTeamSubscription({
                teamId: input.teamId,
                userId: session.user.id,
                role: session.user.role,
            });
            if (!hasTeamAccess) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const [selectedPlan] = await db
                .select({
                    id: niscProductPlan.id,
                    productId: niscProductPlan.productId,
                    pricingModel: niscProductPlan.pricingModel,
                    billingCycle: niscProductPlan.billingCycle,
                    price: niscProductPlan.price,
                    currency: niscProductPlan.currency,
                    commissionRate: niscProductPlan.commissionRate,
                    commissionBase: niscProductPlan.commissionBase,
                    productName: niscProduct.name,
                })
                .from(niscProductPlan)
                .innerJoin(niscProduct, eq(niscProduct.id, niscProductPlan.productId))
                .where(
                    and(
                        eq(niscProductPlan.id, input.productPlanId),
                        eq(niscProductPlan.isActive, true),
                        eq(niscProductPlan.hidden, false),
                        eq(niscProduct.isActive, true),
                        eq(niscProduct.hidden, false),
                        or(
                            eq(niscProduct.id, NISC_MEDIA_BUYING_PRODUCT_ID),
                            ilike(niscProduct.name, "%media buying%"),
                        ),
                    ),
                )
                .limit(1);

            if (!selectedPlan) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid media buying plan selected",
                });
            }

            const [existing] = await db
                .select({ id: niscClientSubscription.id })
                .from(niscClientSubscription)
                .where(
                    and(
                        sql`(${niscClientSubscription.serviceRefs}->>'adPlatform') = ${input.platform}`,
                        sql`(${niscClientSubscription.serviceRefs}->>'adAccountId') = ${input.accountId}`,
                    ),
                )
                .limit(1);
            if (existing) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "This ad account is already linked to a subscription",
                });
            }

            const now = new Date();
            const subId = crypto.randomUUID();
            const pricingModel = selectedPlan.pricingModel as "FIXED" | "COMMISSION";

            const [created] = await db
                .insert(niscClientSubscription)
                .values({
                    id: subId,
                    name: input.accountName?.trim() || `${selectedPlan.productName} - ${input.accountId}`,
                    teamId: input.teamId,
                    productId: selectedPlan.productId,
                    productPlanId: selectedPlan.id,
                    recordedBy: session.user.id,
                    subscribedBy: session.user.id,
                    status: "ACTIVE",
                    subscriptionDate: now,
                    billingCycle: pricingModel === "FIXED" ? selectedPlan.billingCycle ?? "MONTHLY" : null,
                    autoRenew: false,
                    pricingModel,
                    agreedPrice: pricingModel === "FIXED" ? selectedPlan.price ?? null : null,
                    agreedCurrency: selectedPlan.currency ?? "KES",
                    agreedCommissionRate:
                        pricingModel === "COMMISSION" && selectedPlan.commissionRate != null
                            ? String(selectedPlan.commissionRate)
                            : null,
                    agreedCommissionBase:
                        pricingModel === "COMMISSION" ? selectedPlan.commissionBase ?? null : null,
                    serviceRefs: {
                        adPlatform: input.platform,
                        adAccountId: input.accountId,
                        adAccountName: input.accountName?.trim() || null,
                    },
                    metadata: {
                        adServingFee: input.adServingFee,
                        adServingFeeCurrency: input.adServingFeeCurrency,
                    },
                })
                .returning();

            if (!created) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create media buying subscription",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: created.id,
                userId: session.user.id,
                action: "CREATE_MEDIA_BUYING_SUBSCRIPTION",
                description: `Created media buying subscription for ${input.platform} account ${input.accountId}`,
                metadata: {
                    platform: input.platform,
                    accountId: input.accountId,
                    productPlanId: input.productPlanId,
                    adServingFee: input.adServingFee,
                    adServingFeeCurrency: input.adServingFeeCurrency,
                },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(created);
        }),

    /** Active SEO product + plans (Search Console / GA4 subscriptions share this product; scope is stored in serviceRefs). */
    getSeoProductForSubscription: protectedProcedure
        .output(seoProductForSubscriptionOutputSchema.nullable())
        .query(async () => {
            const product = await db.query.niscProduct.findFirst({
                where: and(
                    eq(niscProduct.isActive, true),
                    eq(niscProduct.hidden, false),
                    or(
                        eq(niscProduct.id, NISC_SEO_REPORTS_PRODUCT_ID),
                        ilike(niscProduct.name, "%seo report%"),
                        ilike(niscProduct.name, "%seo%"),
                    ),
                ),
                with: {
                    plans: {
                        where: and(eq(niscProductPlan.isActive, true), eq(niscProductPlan.hidden, false)),
                        orderBy: (plan, { asc: a }) => [a(plan.sortOrder), a(plan.createdAt)],
                    },
                },
            });

            if (!product) return null;

            return {
                id: product.id,
                name: product.name,
                plans: (product.plans ?? []).map((plan) => ({
                    id: plan.id,
                    name: plan.name,
                    pricingModel: plan.pricingModel as "FIXED" | "COMMISSION",
                    billingCycle: (plan.billingCycle as z.infer<typeof billingCycleSchema> | null) ?? null,
                    price: plan.price ?? null,
                    currency: plan.currency ?? null,
                    agreedCommissionRate:
                        plan.commissionRate != null ? Number(plan.commissionRate) : null,
                    agreedCommissionBase: plan.commissionBase ?? null,
                })),
            };
        }),

    /** Whether this Search Console site or GA4 property already has an SEO subscription row. */
    getLinkedSeoSubscriptionByResource: protectedProcedure
        .input(seoLinkLookupInputSchema)
        .output(adAccountLinkLookupOutputSchema)
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view linked subscriptions",
                });
            }

            const readScope = await buildSubscriptionReadScope(session.user.id, session.user.role);
            const scopeClause =
                input.scope === "SEARCH_CONSOLE"
                    ? and(
                          sql`(${niscClientSubscription.serviceRefs}->>'seoScope') = 'SEARCH_CONSOLE'`,
                          sql`(${niscClientSubscription.serviceRefs}->>'searchConsoleSiteUrl') = ${input.searchConsoleSiteUrl}`,
                      )
                    : and(
                          sql`(${niscClientSubscription.serviceRefs}->>'seoScope') = 'GA4'`,
                          sql`(${niscClientSubscription.serviceRefs}->>'ga4PropertyId') = ${input.ga4PropertyId}`,
                      );

            const [row] = await db
                .select({
                    id: niscClientSubscription.id,
                    teamId: niscClientSubscription.teamId,
                    teamName: team.name,
                })
                .from(niscClientSubscription)
                .leftJoin(team, eq(team.id, niscClientSubscription.teamId))
                .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
                .where(and(ilike(niscProduct.name, "%seo%"), scopeClause, readScope ?? sql`true`))
                .limit(1);

            return {
                hasLinkedSubscription: !!row,
                subscriptionId: row?.id ?? null,
                teamId: row?.teamId ?? null,
                teamName: row?.teamName ?? null,
            };
        }),

    /** Create a team SEO subscription for Search Console (site URL) or GA4 (property id) - one subscription per tab integration. */
    createSeoSubscription: protectedProcedure
        .input(createSeoSubscriptionInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to create subscriptions",
                });
            }

            const hasTeamAccess = await canAssignTeamSubscription({
                teamId: input.teamId,
                userId: session.user.id,
                role: session.user.role,
            });
            if (!hasTeamAccess) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const [selectedPlan] = await db
                .select({
                    id: niscProductPlan.id,
                    productId: niscProductPlan.productId,
                    pricingModel: niscProductPlan.pricingModel,
                    billingCycle: niscProductPlan.billingCycle,
                    price: niscProductPlan.price,
                    currency: niscProductPlan.currency,
                    commissionRate: niscProductPlan.commissionRate,
                    commissionBase: niscProductPlan.commissionBase,
                    productName: niscProduct.name,
                })
                .from(niscProductPlan)
                .innerJoin(niscProduct, eq(niscProduct.id, niscProductPlan.productId))
                .where(
                    and(
                        eq(niscProductPlan.id, input.productPlanId),
                        eq(niscProductPlan.isActive, true),
                        eq(niscProductPlan.hidden, false),
                        eq(niscProduct.isActive, true),
                        eq(niscProduct.hidden, false),
                        ilike(niscProduct.name, "%seo%"),
                    ),
                )
                .limit(1);

            if (!selectedPlan) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid Ovnia Discover plan selected",
                });
            }

            const dupClause =
                input.scope === "SEARCH_CONSOLE"
                    ? and(
                          sql`(${niscClientSubscription.serviceRefs}->>'seoScope') = 'SEARCH_CONSOLE'`,
                          sql`(${niscClientSubscription.serviceRefs}->>'searchConsoleSiteUrl') = ${input.searchConsoleSiteUrl}`,
                      )
                    : and(
                          sql`(${niscClientSubscription.serviceRefs}->>'seoScope') = 'GA4'`,
                          sql`(${niscClientSubscription.serviceRefs}->>'ga4PropertyId') = ${input.ga4PropertyId}`,
                      );

            const [existing] = await db
                .select({ id: niscClientSubscription.id })
                .from(niscClientSubscription)
                .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
                .where(and(ilike(niscProduct.name, "%seo%"), dupClause))
                .limit(1);
            if (existing) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message:
                        input.scope === "SEARCH_CONSOLE"
                            ? "This Search Console site is already linked to a subscription"
                            : "This GA4 property is already linked to a subscription",
                });
            }

            const serviceRefs =
                input.scope === "SEARCH_CONSOLE"
                    ? {
                          seoScope: "SEARCH_CONSOLE" as const,
                          searchConsoleSiteUrl: input.searchConsoleSiteUrl,
                      }
                    : {
                          seoScope: "GA4" as const,
                          ga4PropertyId: input.ga4PropertyId,
                          ga4DisplayName: input.ga4DisplayName?.trim() || null,
                      };

            const subName =
                input.scope === "SEARCH_CONSOLE"
                    ? `SEO (Search Console) - ${input.searchConsoleSiteUrl}`
                    : `SEO (GA4) - ${input.ga4DisplayName?.trim() || input.ga4PropertyId}`;

            const now = new Date();
            const subId = crypto.randomUUID();
            const pricingModel = selectedPlan.pricingModel as "FIXED" | "COMMISSION";

            const [created] = await db
                .insert(niscClientSubscription)
                .values({
                    id: subId,
                    name: subName,
                    teamId: input.teamId,
                    productId: selectedPlan.productId,
                    productPlanId: selectedPlan.id,
                    recordedBy: session.user.id,
                    subscribedBy: session.user.id,
                    status: "ACTIVE",
                    subscriptionDate: now,
                    billingCycle: pricingModel === "FIXED" ? selectedPlan.billingCycle ?? "MONTHLY" : null,
                    autoRenew: false,
                    pricingModel,
                    agreedPrice: pricingModel === "FIXED" ? selectedPlan.price ?? null : null,
                    agreedCurrency: selectedPlan.currency ?? "KES",
                    agreedCommissionRate:
                        pricingModel === "COMMISSION" && selectedPlan.commissionRate != null
                            ? String(selectedPlan.commissionRate)
                            : null,
                    agreedCommissionBase:
                        pricingModel === "COMMISSION" ? selectedPlan.commissionBase ?? null : null,
                    serviceRefs,
                    metadata: {
                        managementFee: input.managementFee,
                        managementFeeCurrency: input.managementFeeCurrency,
                        seoScope: input.scope,
                    },
                })
                .returning();

            if (!created) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create SEO subscription",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: created.id,
                userId: session.user.id,
                action: "CREATE_SEO_SUBSCRIPTION",
                description:
                    input.scope === "SEARCH_CONSOLE"
                        ? `Created SEO (Search Console) subscription for ${input.searchConsoleSiteUrl}`
                        : `Created SEO (GA4) subscription for ${input.ga4PropertyId}`,
                metadata: {
                    scope: input.scope,
                    productPlanId: input.productPlanId,
                    managementFee: input.managementFee,
                    managementFeeCurrency: input.managementFeeCurrency,
                    ...(input.scope === "SEARCH_CONSOLE"
                        ? { searchConsoleSiteUrl: input.searchConsoleSiteUrl }
                        : { ga4PropertyId: input.ga4PropertyId }),
                },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(created);
        }),

    /** Return ad account IDs linked to media buying subscriptions for a team/platform. */
    listLinkedAdAccountsForTeam: protectedProcedure
        .input(linkedAdAccountsForTeamInputSchema)
        .output(z.array(z.string()))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view linked ad accounts",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const rows = await db
                .select({ serviceRefs: niscClientSubscription.serviceRefs })
                .from(niscClientSubscription)
                .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
                .where(
                    and(
                        eq(niscClientSubscription.teamId, teamId),
                        or(
                            eq(niscProduct.id, NISC_MEDIA_BUYING_PRODUCT_ID),
                            ilike(niscProduct.name, "%media buying%"),
                        ),
                        sql`(${niscClientSubscription.serviceRefs}->>'adPlatform') = ${input.platform}`,
                    ),
                );

            const ids = new Set<string>();
            for (const row of rows) {
                const refs = row.serviceRefs as Record<string, unknown> | null;
                const accountId = refs?.adAccountId;
                if (typeof accountId === "string" && accountId.trim().length > 0) {
                    ids.add(accountId);
                }
            }

            return [...ids];
        }),

    /** Return linked ad accounts (id + name) from media buying subscriptions for a team/platform. */
    listLinkedAdAccountsForTeamDetailed: protectedProcedure
        .input(linkedAdAccountsForTeamInputSchema)
        .output(z.array(linkedAdAccountItemSchema))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view linked ad accounts",
                });
            }

            const teamId = await getTeamIdBySlug(input.teamSlug);
            if (!teamId) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Team not found",
                });
            }

            if (!isAgencyUserRole(session.user.role) && !(await isTeamMember(teamId, session.user.id))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const rows = await db
                .select({
                    serviceRefs: niscClientSubscription.serviceRefs,
                    name: niscClientSubscription.name,
                })
                .from(niscClientSubscription)
                .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
                .where(
                    and(
                        eq(niscClientSubscription.teamId, teamId),
                        or(
                            eq(niscProduct.id, NISC_MEDIA_BUYING_PRODUCT_ID),
                            ilike(niscProduct.name, "%media buying%"),
                        ),
                        sql`(${niscClientSubscription.serviceRefs}->>'adPlatform') = ${input.platform}`,
                    ),
                );

            const byId = new Map<string, { accountId: string; accountName: string | null }>();
            for (const row of rows) {
                const refs = row.serviceRefs as Record<string, unknown> | null;
                const accountId = refs?.adAccountId;
                if (typeof accountId !== "string" || accountId.trim().length === 0) continue;
                const accountNameRaw = refs?.adAccountName;
                const accountName =
                    typeof accountNameRaw === "string" && accountNameRaw.trim().length > 0
                        ? accountNameRaw.trim()
                        : row.name ?? null;
                if (!byId.has(accountId)) {
                    byId.set(accountId, { accountId, accountName });
                }
            }

            return [...byId.values()];
        }),

    /** Create a new subscription */
    create: protectedProcedure
        .input(createSubscriptionInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to create subscriptions",
                });
            }

            if (!isAgencySuperAdminRole(session.user.role)) {
                if (input.userId && input.userId !== session.user.id) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "Only AGENCY_SUPER_ADMIN can create subscriptions for another user",
                    });
                }
                if (input.recordedBy && input.recordedBy !== session.user.id) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "Only AGENCY_SUPER_ADMIN can set recordedBy to another user",
                    });
                }
            }
            if (input.teamId && !isAgencyUserRole(session.user.role)) {
                const member = await isTeamMember(input.teamId, session.user.id);
                if (!member) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You do not have access to this team",
                    });
                }
            }

            const [product] = await db
                .select({ id: niscProduct.id })
                .from(niscProduct)
                .where(and(eq(niscProduct.id, input.productId), eq(niscProduct.hidden, false)))
                .limit(1);
            if (!product) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
            }

            if (input.productPlanId) {
                const [plan] = await db
                    .select({ id: niscProductPlan.id })
                    .from(niscProductPlan)
                    .where(
                        and(
                            eq(niscProductPlan.id, input.productPlanId),
                            eq(niscProductPlan.productId, input.productId),
                            eq(niscProductPlan.hidden, false),
                        ),
                    )
                    .limit(1);
                if (!plan) {
                    throw new TRPCError({
                        code: "NOT_FOUND",
                        message: "Plan not found or does not belong to the specified product",
                    });
                }
            }

            const subId = crypto.randomUUID();
            const [sub] = await db
                .insert(niscClientSubscription)
                .values({
                    id: subId,
                    name: input.name ?? null,
                    userId: input.userId ?? null,
                    teamId: input.teamId ?? null,
                    productId: input.productId,
                    productPlanId: input.productPlanId ?? null,
                    orderId: input.orderId ?? null,
                    subscribedBy: input.subscribedBy ?? null,
                    recordedBy: input.recordedBy ?? session.user.id,
                    status: input.status,
                    subscriptionDate: input.subscriptionDate ?? null,
                    billingCycle: input.billingCycle ?? null,
                    nextRenewalDate: input.nextRenewalDate ?? null,
                    expiryDate: input.expiryDate ?? null,
                    autoRenew: input.autoRenew,
                    pricingModel: input.pricingModel,
                    agreedPrice: input.agreedPrice ?? null,
                    agreedCurrency: input.agreedCurrency,
                    agreedCost: input.agreedCost ?? null,
                    agreedCostCurrency: input.agreedCostCurrency ?? null,
                    providerCost: input.providerCost ?? null,
                    providerCostCurrency: input.providerCostCurrency ?? null,
                    agreedCommissionRate:
                        input.agreedCommissionRate != null
                            ? String(input.agreedCommissionRate)
                            : null,
                    agreedCommissionBase: input.agreedCommissionBase ?? null,
                    primaryDomain: input.primaryDomain ?? null,
                    pleskFilterId: input.pleskFilterId ?? null,
                    pleskOwnerId: input.pleskOwnerId ?? null,
                    pleskFtpLogin: input.pleskFtpLogin ?? null,
                    pleskFtpPassword: input.pleskFtpPassword ?? null,
                    hostingType: input.hostingType ?? null,
                    openProviderId: input.openProviderId ?? null,
                    domainAuthCode: input.domainAuthCode ?? null,
                    nameserverGroupId: input.nameserverGroupId ?? null,
                    wpInstallationId: input.wpInstallationId ?? null,
                    serviceRefs: input.serviceRefs ?? null,
                    hostingSubscriptionId: input.hostingSubscriptionId ?? null,
                    notes: input.notes ?? null,
                    metadata: input.metadata ?? null,
                    progressPercent: input.progressPercent ?? null,
                    progressStatus: input.progressStatus ?? null,
                })
                .returning();

            if (!sub) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create subscription",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: sub.id,
                userId: session.user.id,
                action: "CREATE",
                description: `Created ${sub.pricingModel} subscription for product ${input.productId}`,
                metadata: {
                    productId: input.productId,
                    productPlanId: input.productPlanId ?? null,
                    pricingModel: input.pricingModel,
                    status: input.status,
                },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(sub);
        }),

    /** Create a non-renewable custom service with a free-text name, optional dates, and progress tracking. */
    createOneTimeService: protectedProcedure
        .input(createOneTimeServiceInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to create services",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can create one-time services",
                });
            }

            const hasTeamAccess = await canAssignTeamSubscription({
                teamId: input.teamId,
                userId: session.user.id,
                role: session.user.role,
            });
            if (!hasTeamAccess) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this team",
                });
            }

            const productId = await ensureOneTimeServicesProduct();
            const subId = crypto.randomUUID();
            const [sub] = await db
                .insert(niscClientSubscription)
                .values({
                    id: subId,
                    name: input.name,
                    teamId: input.teamId,
                    productId,
                    productPlanId: null,
                    recordedBy: session.user.id,
                    subscribedBy: session.user.id,
                    status: input.status,
                    subscriptionDate: input.subscriptionDate ?? null,
                    expiryDate: input.expiryDate ?? null,
                    nextRenewalDate: input.nextRenewalDate ?? null,
                    billingCycle: "ONE_TIME",
                    autoRenew: false,
                    pricingModel: "FIXED",
                    agreedPrice: input.agreedPrice?.trim() ? input.agreedPrice.trim() : null,
                    agreedCurrency: input.agreedCurrency,
                    progressPercent: input.progressPercent,
                    progressStatus: input.progressStatus,
                })
                .returning();

            if (!sub) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create one-time service",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: sub.id,
                userId: session.user.id,
                action: "CREATE",
                description: `Created one-time service "${input.name}"`,
                metadata: {
                    productId,
                    billingCycle: "ONE_TIME",
                    status: input.status,
                    progressStatus: input.progressStatus,
                    progressPercent: input.progressPercent,
                },
                ipAddress: null,
                userAgent: null,
            });

            const initialNote = input.initialNote?.trim();
            if (initialNote) {
                await db.insert(niscClientSubscriptionNote).values({
                    id: crypto.randomUUID(),
                    subscriptionId: sub.id,
                    userId: session.user.id,
                    content: initialNote,
                });
            }

            return mapSubscription(sub);
        }),

    /** Update delivery progress for a one-time (or progress-tracked) service. Agency only. */
    updateProgress: protectedProcedure
        .input(updateProgressInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to update progress",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can update service progress",
                });
            }

            const [existing] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (
                existing.productId === ZEEPO_AI_PRODUCT_ID ||
                existing.productId === ZEEPO_AI_AGENT_PRODUCT_ID
            ) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Progress tracking is not used for Zeepo subscriptions",
                });
            }

            if (input.progressPercent === undefined && input.progressStatus === undefined) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Provide progressPercent and/or progressStatus",
                });
            }

            const patch: Record<string, unknown> = {};
            if (input.progressPercent !== undefined) patch.progressPercent = input.progressPercent;
            if (input.progressStatus !== undefined) patch.progressStatus = input.progressStatus;

            const [updated] = await db
                .update(niscClientSubscription)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .set(patch as any)
                .where(eq(niscClientSubscription.id, input.id))
                .returning();

            if (!updated) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: input.id,
                userId: session.user.id,
                action: "UPDATE_PROGRESS",
                description: "Updated service progress",
                metadata: {
                    previousPercent: existing.progressPercent ?? null,
                    previousStatus: existing.progressStatus ?? null,
                    progressPercent: input.progressPercent ?? existing.progressPercent ?? null,
                    progressStatus: input.progressStatus ?? existing.progressStatus ?? null,
                },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(updated);
        }),

    /** List delivery notes for a subscription (newest first). */
    listNotes: protectedProcedure
        .input(listNotesInputSchema)
        .output(z.array(subscriptionNoteOutputSchema))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view notes",
                });
            }

            const [sub] = await db
                .select({
                    id: niscClientSubscription.id,
                    userId: niscClientSubscription.userId,
                    teamId: niscClientSubscription.teamId,
                })
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.subscriptionId))
                .limit(1);
            if (!sub) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!(await canReadSubscription(sub, session.user.id, session.user.role))) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "You do not have access to this subscription",
                });
            }

            const notes = await db
                .select({
                    id: niscClientSubscriptionNote.id,
                    subscriptionId: niscClientSubscriptionNote.subscriptionId,
                    userId: niscClientSubscriptionNote.userId,
                    content: niscClientSubscriptionNote.content,
                    createdAt: niscClientSubscriptionNote.createdAt,
                    updatedAt: niscClientSubscriptionNote.updatedAt,
                    userName: userTable.name,
                    userEmail: userTable.email,
                })
                .from(niscClientSubscriptionNote)
                .leftJoin(userTable, eq(userTable.id, niscClientSubscriptionNote.userId))
                .where(eq(niscClientSubscriptionNote.subscriptionId, input.subscriptionId))
                .orderBy(desc(niscClientSubscriptionNote.createdAt));

            return notes.map((note) => ({
                id: note.id,
                subscriptionId: note.subscriptionId,
                userId: note.userId,
                userName: note.userName ?? note.userEmail ?? null,
                content: note.content,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
            }));
        }),

    /** Add a delivery note. Agency only. */
    addNote: protectedProcedure
        .input(addNoteInputSchema)
        .output(subscriptionNoteOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to add notes",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can add service notes",
                });
            }

            const [sub] = await db
                .select({ id: niscClientSubscription.id })
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.subscriptionId))
                .limit(1);
            if (!sub) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }

            const noteId = crypto.randomUUID();
            const [note] = await db
                .insert(niscClientSubscriptionNote)
                .values({
                    id: noteId,
                    subscriptionId: input.subscriptionId,
                    userId: session.user.id,
                    content: input.content,
                })
                .returning();

            if (!note) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to add note",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: input.subscriptionId,
                userId: session.user.id,
                action: "ADD_NOTE",
                description: "Added a delivery note",
                metadata: { noteId },
                ipAddress: null,
                userAgent: null,
            });

            return {
                id: note.id,
                subscriptionId: note.subscriptionId,
                userId: note.userId,
                userName: session.user.name ?? session.user.email ?? null,
                content: note.content,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
            };
        }),

    /** Edit a delivery note. Agency only. */
    updateNote: protectedProcedure
        .input(updateNoteInputSchema)
        .output(subscriptionNoteOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to update notes",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can update service notes",
                });
            }

            const [existing] = await db
                .select()
                .from(niscClientSubscriptionNote)
                .where(eq(niscClientSubscriptionNote.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Note not found" });
            }

            const [note] = await db
                .update(niscClientSubscriptionNote)
                .set({ content: input.content })
                .where(eq(niscClientSubscriptionNote.id, input.id))
                .returning();

            if (!note) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Note not found" });
            }

            const [author] = await db
                .select({ name: userTable.name, email: userTable.email })
                .from(userTable)
                .where(eq(userTable.id, note.userId))
                .limit(1);

            return {
                id: note.id,
                subscriptionId: note.subscriptionId,
                userId: note.userId,
                userName: author?.name ?? author?.email ?? null,
                content: note.content,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
            };
        }),

    /** Delete a delivery note. Agency only. */
    deleteNote: protectedProcedure
        .input(deleteNoteInputSchema)
        .output(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to delete notes",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can delete service notes",
                });
            }

            const [existing] = await db
                .select({
                    id: niscClientSubscriptionNote.id,
                    subscriptionId: niscClientSubscriptionNote.subscriptionId,
                })
                .from(niscClientSubscriptionNote)
                .where(eq(niscClientSubscriptionNote.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Note not found" });
            }

            await db
                .delete(niscClientSubscriptionNote)
                .where(eq(niscClientSubscriptionNote.id, input.id));

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: existing.subscriptionId,
                userId: session.user.id,
                action: "DELETE_NOTE",
                description: "Deleted a delivery note",
                metadata: { noteId: existing.id },
                ipAddress: null,
                userAgent: null,
            });

            return { id: existing.id };
        }),

    /** Update a subscription */
    update: protectedProcedure
        .input(updateSubscriptionInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to update subscriptions",
                });
            }

            const [existing] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!canMutateSubscription(existing, session.user.id, session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can update this subscription",
                });
            }

            const { id, ...rest } = input;
            const patch: Record<string, unknown> = {};
            if (rest.name !== undefined) patch.name = rest.name ?? null;
            if (rest.userId !== undefined) patch.userId = rest.userId ?? null;
            if (rest.teamId !== undefined) patch.teamId = rest.teamId ?? null;
            if (rest.productPlanId !== undefined) {
                if (rest.productPlanId) {
                    const [plan] = await db
                        .select({ id: niscProductPlan.id })
                        .from(niscProductPlan)
                        .where(
                            and(
                                eq(niscProductPlan.id, rest.productPlanId),
                                eq(niscProductPlan.productId, existing.productId),
                                eq(niscProductPlan.hidden, false),
                            ),
                        )
                        .limit(1);
                    if (!plan) {
                        throw new TRPCError({
                            code: "NOT_FOUND",
                            message: "Plan not found or does not belong to this subscription's product",
                        });
                    }
                }
                patch.productPlanId = rest.productPlanId ?? null;
            }
            if (rest.status !== undefined) patch.status = rest.status;
            if (rest.subscriptionDate !== undefined) patch.subscriptionDate = rest.subscriptionDate ?? null;
            if (rest.billingCycle !== undefined) patch.billingCycle = rest.billingCycle;
            if (rest.nextRenewalDate !== undefined) patch.nextRenewalDate = rest.nextRenewalDate ?? null;
            if (rest.expiryDate !== undefined) patch.expiryDate = rest.expiryDate ?? null;
            if (rest.autoRenew !== undefined) patch.autoRenew = rest.autoRenew;
            if (rest.agreedPrice !== undefined) patch.agreedPrice = rest.agreedPrice ?? null;
            if (rest.agreedCurrency !== undefined) patch.agreedCurrency = rest.agreedCurrency;
            if (rest.agreedCommissionRate !== undefined)
                patch.agreedCommissionRate =
                    rest.agreedCommissionRate != null ? String(rest.agreedCommissionRate) : null;
            if (rest.agreedCommissionBase !== undefined)
                patch.agreedCommissionBase = rest.agreedCommissionBase ?? null;
            if (rest.primaryDomain !== undefined) patch.primaryDomain = rest.primaryDomain ?? null;
            if (rest.pleskFilterId !== undefined) patch.pleskFilterId = rest.pleskFilterId ?? null;
            if (rest.pleskOwnerId !== undefined) patch.pleskOwnerId = rest.pleskOwnerId ?? null;
            if (rest.pleskFtpLogin !== undefined) patch.pleskFtpLogin = rest.pleskFtpLogin ?? null;
            if (rest.pleskFtpPassword !== undefined) patch.pleskFtpPassword = rest.pleskFtpPassword ?? null;
            if (rest.hostingType !== undefined) patch.hostingType = rest.hostingType ?? null;
            if (rest.openProviderId !== undefined) patch.openProviderId = rest.openProviderId ?? null;
            if (rest.domainAuthCode !== undefined) patch.domainAuthCode = rest.domainAuthCode ?? null;
            if (rest.nameserverGroupId !== undefined)
                patch.nameserverGroupId = rest.nameserverGroupId ?? null;
            if (rest.wpInstallationId !== undefined) patch.wpInstallationId = rest.wpInstallationId ?? null;
            if (rest.serviceRefs !== undefined) patch.serviceRefs = rest.serviceRefs ?? null;
            if (rest.notes !== undefined) patch.notes = rest.notes ?? null;
            if (rest.metadata !== undefined) patch.metadata = rest.metadata ?? null;
            if (rest.progressPercent !== undefined) patch.progressPercent = rest.progressPercent ?? null;
            if (rest.progressStatus !== undefined) patch.progressStatus = rest.progressStatus ?? null;
            if (rest.billingCycle === "ONE_TIME") patch.autoRenew = false;

            const [updated] = await db
                .update(niscClientSubscription)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .set(patch as any)
                .where(eq(niscClientSubscription.id, id))
                .returning();

            if (!updated) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: id,
                userId: session.user.id,
                action: "UPDATE",
                description: `Updated subscription`,
                metadata: { previousStatus: existing.status, newStatus: rest.status ?? existing.status },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(updated);
        }),

    /** Higher catalog plans for the same product, ranked by sortOrder. Downgrades are never returned. */
    listUpgradePlans: protectedProcedure
        .input(subscriptionUpgradeAccessInputSchema)
        .output(listUpgradePlansOutputSchema)
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view upgrade plans",
                });
            }

            const sub = await loadSubscriptionForUpgrade({
                subscriptionId: input.subscriptionId,
                teamSlug: input.teamSlug,
                userId: session.user.id,
                role: session.user.role,
            });

            return buildListUpgradePlansResult(sub);
        }),

    /** Hosting details: resolve the linked subscription and its upgrade options in one DB round-trip. */
    listUpgradePlansByPleskId: protectedProcedure
        .input(
            z.object({
                pleskSubscriptionId: z.union([z.string(), z.number()]),
                teamSlug: z.string().optional(),
                domain: z.string().optional(),
            }),
        )
        .output(listUpgradePlansByPleskOutputSchema)
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view upgrade plans",
                });
            }

            const subscriptionId = await findLinkedNiscSubscriptionIdByPlesk({
                pleskSubscriptionId: input.pleskSubscriptionId,
                domain: input.domain,
            });
            if (!subscriptionId) {
                return emptyUpgradePlansByPlesk("No linked subscription found");
            }

            try {
                const sub = await loadSubscriptionForUpgrade({
                    subscriptionId,
                    teamSlug: input.teamSlug,
                    userId: session.user.id,
                    role: session.user.role,
                });
                return {
                    subscriptionId: sub.id,
                    ...(await buildListUpgradePlansResult(sub)),
                };
            } catch (error) {
                if (error instanceof TRPCError && (error.code === "FORBIDDEN" || error.code === "NOT_FOUND")) {
                    return emptyUpgradePlansByPlesk("No linked subscription found");
                }
                throw error;
            }
        }),

    /** Cancel a subscription */
    cancel: protectedProcedure
        .input(cancelSubscriptionInputSchema)
        .output(subscriptionOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to cancel subscriptions",
                });
            }

            const [existing] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!canMutateSubscription(existing, session.user.id, session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can cancel this subscription",
                });
            }
            if (existing.status === "CANCELLED") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Subscription is already cancelled",
                });
            }

            const [updated] = await db
                .update(niscClientSubscription)
                .set({ status: "CANCELLED" })
                .where(eq(niscClientSubscription.id, input.id))
                .returning();

            if (!updated) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: input.id,
                userId: session.user.id,
                action: "CANCEL",
                description: input.reason
                    ? `Cancelled subscription: ${input.reason}`
                    : "Cancelled subscription",
                metadata: { previousStatus: existing.status, reason: input.reason ?? null },
                ipAddress: null,
                userAgent: null,
            });

            return mapSubscription(updated);
        }),

    /** Permanently delete a subscription (agency super admin only). */
    delete: protectedProcedure
        .input(deleteSubscriptionInputSchema)
        .output(z.object({ success: z.literal(true) }))
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to delete subscriptions",
                });
            }
            if (!isAgencySuperAdminRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ super admins can delete subscriptions",
                });
            }

            const [existing] = await db
                .select({ id: niscClientSubscription.id, name: niscClientSubscription.name })
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }

            try {
                await db.delete(niscClientSubscription).where(eq(niscClientSubscription.id, input.id));
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: `Could not delete subscription: ${message}`,
                });
            }

            return { success: true as const };
        }),

    /** Send a service renewal reminder email. Grace period: 7 days before suspension for most services; for domains, suspension is immediate. */
    sendRenewalEmail: protectedProcedure
        .input(
            z.object({
                subscriptionId: z.string(),
                to: z.string().email(),
                ccOrBcc: z
                    .object({
                        type: z.enum(["cc", "bcc"]),
                        email: z.string().email(),
                    })
                    .optional(),
            })
        )
        .output(z.object({ sent: z.boolean() }))
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to send renewal emails",
                });
            }

            const sub = await db.query.niscClientSubscription.findFirst({
                where: eq(niscClientSubscription.id, input.subscriptionId),
                with: {
                    product: { columns: { name: true } },
                    productPlan: { columns: { name: true } },
                },
            });
            if (!sub) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!canMutateSubscription(sub, session.user.id, session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can send renewal emails for this subscription",
                });
            }

            const productName = oneRelation(sub.product).name;
            const planName = oneRelation(sub.productPlan)?.name ?? null;
            const serviceNameLabel = planName ? `${productName} - ${planName}` : productName;
            const subscriptionName = sub.name ?? null;
            const isDomain = productName.toLowerCase().includes("domain");
            const gracePeriodText = isDomain
                ? "For domain services, suspension is immediate after expiry."
                : "Your service will be suspended 7 days after the expiry date if not renewed.";
            const subscriptionDateStr = sub.subscriptionDate
                ? new Date(sub.subscriptionDate).toLocaleDateString()
                : " ";
            const expiryDateStr = sub.expiryDate ? new Date(sub.expiryDate).toLocaleDateString() : " ";

            const { renderServiceRenewalReminderEmail } = await import("../lib/email-templates");
            const html = await renderServiceRenewalReminderEmail({
                serviceName: serviceNameLabel,
                subscriptionName: subscriptionName ?? undefined,
                subscriptionDate: subscriptionDateStr,
                expiryDate: expiryDateStr,
                gracePeriodText,
            });

            const { sendEmail } = await import("../lib/email");
            const cc = input.ccOrBcc?.type === "cc" ? [input.ccOrBcc.email] : undefined;
            const bcc = input.ccOrBcc?.type === "bcc" ? [input.ccOrBcc.email] : undefined;
            const subject = `Renewal reminder: ${subscriptionName ?? serviceNameLabel}`;
            await sendEmail({
                to: input.to,
                subject,
                html,
                cc,
                bcc,
            });

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: input.subscriptionId,
                userId: session.user.id,
                action: "SEND_RENEWAL_REMINDER",
                description: `Sent renewal reminder email to ${input.to}`,
                metadata: {
                    to: input.to,
                    cc: cc ?? null,
                    bcc: bcc ?? null,
                    subject,
                    serviceName: serviceNameLabel,
                    subscriptionName: subscriptionName ?? null,
                    subscriptionDate: subscriptionDateStr,
                    expiryDate: expiryDateStr,
                    gracePeriodText,
                    sentAt: new Date().toISOString(),
                },
                ipAddress: null,
                userAgent: null,
            });

            return { sent: true };
        }),

    /** Record a renewal for a subscription */
    renew: protectedProcedure
        .input(renewSubscriptionInputSchema)
        .output(
            z.object({
                renewalId: z.string(),
                subscription: subscriptionOutputSchema,
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to renew subscriptions",
                });
            }

            const [existing] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.subscriptionId))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!canMutateSubscription(existing, session.user.id, session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can renew this subscription",
                });
            }

            const renewalId = crypto.randomUUID();
            const updatedSub = await db.transaction(async (tx) => {
                await tx.insert(niscClientSubscriptionRenewal).values({
                    id: renewalId,
                    subscriptionId: input.subscriptionId,
                    renewalType: input.renewalType,
                    renewedBy: input.renewedBy ?? session.user.id,
                    renewalDate: input.renewalDate,
                    newExpiryDate: input.newExpiryDate ?? null,
                    newNextRenewalDate: input.newNextRenewalDate ?? null,
                    billingCycle: input.billingCycle ?? null,
                    status: input.status,
                    renewalPrice: input.renewalPrice ?? null,
                    renewalCurrency: input.renewalCurrency,
                    orderId: input.orderId ?? null,
                    notes: input.notes ?? null,
                });
                const subPatch: Record<string, unknown> = { status: "ACTIVE" };
                if (input.newNextRenewalDate) subPatch.nextRenewalDate = input.newNextRenewalDate;
                if (input.newExpiryDate) subPatch.expiryDate = input.newExpiryDate;
                const [row] = await tx
                    .update(niscClientSubscription)
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    .set(subPatch as any)
                    .where(eq(niscClientSubscription.id, input.subscriptionId))
                    .returning();
                return row;
            });

            if (!updatedSub) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Renewal failed",
                });
            }

            await db.insert(niscClientSubscriptionActivityLog).values({
                id: crypto.randomUUID(),
                subscriptionId: input.subscriptionId,
                userId: session.user.id,
                action: "RENEW",
                description: `Renewed subscription (${input.renewalType})`,
                metadata: {
                    renewalId: renewalId,
                    renewalType: input.renewalType,
                    renewalDate: input.renewalDate,
                    newExpiryDate: input.newExpiryDate ?? null,
                },
                ipAddress: null,
                userAgent: null,
            });

            return {
                renewalId: renewalId,
                subscription: mapSubscription(updatedSub),
            };
        }),

    // ── Commission Entries ────────────────────────────────────────────────────

    /** Record a new commission entry for a COMMISSION subscription */
    recordCommission: protectedProcedure
        .input(recordCommissionInputSchema)
        .output(commissionEntryOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to record commission entries",
                });
            }

            const [sub] = await db
                .select()
                .from(niscClientSubscription)
                .where(eq(niscClientSubscription.id, input.subscriptionId))
                .limit(1);
            if (!sub) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
            }
            if (!canMutateSubscription(sub, session.user.id, session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can record commission entries for this subscription",
                });
            }
            if (sub.pricingModel !== "COMMISSION") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Commission entries can only be recorded for COMMISSION pricing subscriptions",
                });
            }
            if (!sub.productPlanId) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Subscription must have a product plan to record commission entries",
                });
            }
            if (!sub.agreedCommissionRate) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Subscription does not have an agreed commission rate",
                });
            }

            const rate = Number(sub.agreedCommissionRate);
            const commissionAmount = (input.baseAmount * rate) / 100;

            const entryId = crypto.randomUUID();
            const [entry] = await db
                .insert(niscCommissionEntry)
                .values({
                    id: entryId,
                    subscriptionId: input.subscriptionId,
                    productPlanId: sub.productPlanId,
                    teamId: sub.teamId ?? null,
                    period: input.period,
                    baseAmount: String(input.baseAmount),
                    baseAmountDescription: input.baseAmountDescription ?? null,
                    commissionRate: String(rate),
                    commissionAmount: String(commissionAmount),
                    currency: input.currency,
                    status: "DRAFT",
                    notes: input.notes ?? null,
                    createdBy: session.user.id,
                })
                .returning();

            if (!entry) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to record commission entry",
                });
            }

            return mapCommissionEntry(entry);
        }),

    /** List commission entries with optional filters */
    getCommissionEntries: protectedProcedure
        .input(getCommissionEntriesInputSchema.optional())
        .output(z.array(commissionEntryOutputSchema))
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to view commission entries",
                });
            }

            const parts: SQL[] = [];
            if (input?.subscriptionId !== undefined)
                parts.push(eq(niscCommissionEntry.subscriptionId, input.subscriptionId));
            if (input?.teamId !== undefined) parts.push(eq(niscCommissionEntry.teamId, input.teamId));
            if (input?.status !== undefined) parts.push(eq(niscCommissionEntry.status, input.status));
            if (input?.periodFrom) parts.push(gte(niscCommissionEntry.period, input.periodFrom));
            if (input?.periodTo) parts.push(lte(niscCommissionEntry.period, input.periodTo));
            if (!isAgencyUserRole(session.user.role)) {
                parts.push(eq(niscCommissionEntry.createdBy, session.user.id));
            }

            const entries = await db
                .select()
                .from(niscCommissionEntry)
                .where(parts.length ? and(...parts) : sql`true`)
                .orderBy(desc(niscCommissionEntry.period));

            return entries.map(mapCommissionEntry);
        }),

    /** Update a commission entry status (DRAFT → INVOICED → PAID / WAIVED) */
    updateCommissionEntry: protectedProcedure
        .input(updateCommissionEntryInputSchema)
        .output(commissionEntryOutputSchema)
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to update commission entries",
                });
            }

            const [existing] = await db
                .select()
                .from(niscCommissionEntry)
                .where(eq(niscCommissionEntry.id, input.id))
                .limit(1);
            if (!existing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Commission entry not found" });
            }
            if (!isAgencySuperAdminRole(session.user.role) && existing.createdBy !== session.user.id) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the owner can update this commission entry",
                });
            }

            const validTransitions: Record<string, string[]> = {
                DRAFT: ["INVOICED", "WAIVED"],
                INVOICED: ["PAID", "WAIVED"],
                PAID: [],
                WAIVED: [],
            };
            const allowed = validTransitions[existing.status] ?? [];
            if (!allowed.includes(input.status)) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: `Cannot transition commission entry from ${existing.status} to ${input.status}`,
                });
            }

            const patch: Record<string, unknown> = { status: input.status };
            if (input.invoiceId !== undefined) patch.invoiceId = input.invoiceId ?? null;
            if (input.notes !== undefined) patch.notes = input.notes ?? null;

            const [updated] = await db
                .update(niscCommissionEntry)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .set(patch as any)
                .where(eq(niscCommissionEntry.id, input.id))
                .returning();

            if (!updated) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Commission entry not found" });
            }

            return mapCommissionEntry(updated);
        }),

    /** List domain subscriptions for a user/team (product.serviceType === "domain_registration"). Used for domain dropdown in Nisc orders. */
    getDomainSubscriptions: protectedProcedure
        .input(
            z.object({
                userId: z.string().optional(),
                teamId: z.string().optional(),
            }).refine((data) => data.userId != null || data.teamId != null, {
                message: "At least one of userId or teamId is required",
            }),
        )
        .output(
            z.array(
                z.object({
                    id: z.string(),
                    name: z.string().nullable(),
                    primaryDomain: z.string().nullable(),
                }),
            ),
        )
        .query(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to list domain subscriptions",
                });
            }

            const domainParts: SQL[] = [
                or(
                    ilike(niscProduct.serviceType, "%domain%"),
                    ilike(niscProduct.name, "%domain%"),
                ) as SQL,
            ];
            if (!isAgencyUserRole(session.user.role)) {
                if (input.userId != null && input.userId !== session.user.id) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You can only list your own domain subscriptions",
                    });
                }
                if (input.teamId != null && !(await isTeamMember(input.teamId, session.user.id))) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: "You do not have access to this team",
                    });
                }
            }
            if (input.userId != null) domainParts.push(eq(niscClientSubscription.userId, input.userId));
            if (input.teamId != null) domainParts.push(eq(niscClientSubscription.teamId, input.teamId));

            const subs = await db
                .select({
                    id: niscClientSubscription.id,
                    name: niscClientSubscription.name,
                    primaryDomain: niscClientSubscription.primaryDomain,
                })
                .from(niscClientSubscription)
                .innerJoin(niscProduct, eq(niscClientSubscription.productId, niscProduct.id))
                .where(and(...domainParts))
                .orderBy(desc(niscClientSubscription.createdAt));

            return subs.map((s) => ({
                id: s.id,
                name: s.name ?? null,
                primaryDomain: s.primaryDomain ?? null,
            }));
        }),

    /**
     * Agency-only: enqueue (or run inline) the subscription renewal reminder job.
     * Same work as the daily 00:00 UTC QStash schedule.
     */
    runRenewalReminderCron: protectedProcedure
        .input(
            z
                .object({
                    /** When false, fail instead of running in-process if QStash is unavailable. Default true. */
                    allowInline: z.boolean().optional(),
                    /** Allow starting even if another run is active (stale runs are always overridable). */
                    force: z.boolean().optional(),
                })
                .optional(),
        )
        .output(
            z.object({
                queued: z.boolean(),
                runId: z.string(),
                messageId: z.string().optional(),
                scheduleId: z.string().optional(),
                inline: z
                    .object({
                        scanned: z.number(),
                        sent: z.number(),
                        skipped: z.number(),
                        failed: z.number(),
                        hasMore: z.boolean(),
                        status: z.string(),
                    })
                    .optional(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const session = ctx.session;
            if (!session?.user?.id) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in",
                });
            }
            if (!isAgencyUserRole(session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can run the renewal reminder cron",
                });
            }

            const {
                attachQstashMessageId,
                createRenewalReminderRun,
                findActiveRenewalReminderRun,
                isRenewalReminderCronEnabled,
                processSubscriptionRenewalReminders,
                RENEWAL_REMINDER_CRON_DISABLED_MESSAGE,
            } = await import("../lib/subscription-renewal-reminders");

            if (!(await isRenewalReminderCronEnabled())) {
                throw new TRPCError({
                    code: "PRECONDITION_FAILED",
                    message: RENEWAL_REMINDER_CRON_DISABLED_MESSAGE,
                });
            }

            const active = await findActiveRenewalReminderRun();
            if (active && !active.isStale && !input?.force) {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: `A renewal reminder run is already ${active.status} (id ${active.id}). Wait for it to finish or pass force.`,
                });
            }

            const {
                ensureSubscriptionRenewalRemindersSchedule,
                enqueueSubscriptionRenewalReminders,
                getSubscriptionRenewalRemindersWorkerEndpoint,
            } = await import("../lib/qstash/subscription-renewal-reminders");

            let scheduleId: string | undefined;
            try {
                const ensured = await ensureSubscriptionRenewalRemindersSchedule();
                scheduleId = ensured?.scheduleId;
            } catch (err) {
                console.warn(
                    "[subscription-renewal-reminders] ensure schedule failed:",
                    err,
                );
            }

            const runId = await createRenewalReminderRun({
                source: "manual",
                triggeredByUserId: session.user.id,
            });

            const workerUrl = getSubscriptionRenewalRemindersWorkerEndpoint();
            const canQueue =
                !!process.env.QSTASH_TOKEN &&
                !!workerUrl &&
                !workerUrl.includes("localhost") &&
                !workerUrl.includes("127.0.0.1");

            if (canQueue) {
                try {
                    const { messageId } = await enqueueSubscriptionRenewalReminders({
                        source: "manual",
                        triggeredByUserId: session.user.id,
                        offset: 0,
                        runId,
                    });
                    await attachQstashMessageId(runId, messageId);
                    return { queued: true, runId, messageId, scheduleId };
                } catch (err) {
                    if (input?.allowInline === false) {
                        throw new TRPCError({
                            code: "INTERNAL_SERVER_ERROR",
                            message:
                                err instanceof Error
                                    ? err.message
                                    : "Failed to enqueue renewal reminder job",
                        });
                    }
                    console.warn(
                        "[subscription-renewal-reminders] enqueue failed, running inline:",
                        err,
                    );
                }
            }

            if (input?.allowInline === false) {
                throw new TRPCError({
                    code: "PRECONDITION_FAILED",
                    message:
                        "QStash worker endpoint is not configured; cannot queue the job",
                });
            }

            const inline = await processSubscriptionRenewalReminders({
                source: "manual",
                triggeredByUserId: session.user.id,
                offset: 0,
                runId,
            });

            let scanned = inline.scanned;
            let sent = inline.sent;
            let skipped = inline.skipped;
            let failed = inline.failed;
            let offset = inline.nextOffset;
            let hasMore = inline.hasMore;
            let status = inline.status;
            while (hasMore) {
                const next = await processSubscriptionRenewalReminders({
                    source: "continuation",
                    triggeredByUserId: session.user.id,
                    offset,
                    runId,
                });
                scanned += next.scanned;
                sent += next.sent;
                skipped += next.skipped;
                failed += next.failed;
                offset = next.nextOffset;
                hasMore = next.hasMore;
                status = next.status;
            }

            return {
                queued: false,
                runId,
                scheduleId,
                inline: { scanned, sent, skipped, failed, hasMore: false, status },
            };
        }),

    /** Agency-only: live status of the renewal reminder cron + latest run. */
    getRenewalReminderCronStatus: protectedProcedure
        .output(
            z.object({
                enabled: z.boolean(),
                isRunning: z.boolean(),
                isStale: z.boolean(),
                activeRunId: z.string().nullable(),
                schedule: z.object({
                    configured: z.boolean(),
                    scheduleId: z.string(),
                    cron: z.string(),
                    destination: z.string().nullable(),
                    isPaused: z.boolean().nullable(),
                    scheduleExists: z.boolean(),
                    error: z.string().nullable(),
                }),
                latestRun: z
                    .object({
                        id: z.string(),
                        source: z.string(),
                        status: z.string(),
                        scanned: z.number(),
                        sent: z.number(),
                        skipped: z.number(),
                        failed: z.number(),
                        summary: z.string().nullable(),
                        lastError: z.string().nullable(),
                        startedAt: z.date().nullable(),
                        finishedAt: z.date().nullable(),
                        heartbeatAt: z.date().nullable(),
                        createdAt: z.date(),
                        triggeredByUserId: z.string().nullable(),
                    })
                    .nullable(),
            }),
        )
        .query(async ({ ctx }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencyUserRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can view renewal reminder cron status",
                });
            }

            const {
                findActiveRenewalReminderRun,
                getRenewalReminderCronSetting,
                SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY,
            } = await import("../lib/subscription-renewal-reminders");
            const { getSubscriptionRenewalRemindersScheduleStatus } = await import(
                "../lib/qstash/subscription-renewal-reminders"
            );
            const { agencyCronJobRun } = await import("@npanel/db/schema/agency-cron-jobs");

            const [active, schedule, latest, setting] = await Promise.all([
                findActiveRenewalReminderRun(),
                getSubscriptionRenewalRemindersScheduleStatus(),
                db.query.agencyCronJobRun.findFirst({
                    where: eq(agencyCronJobRun.jobKey, SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY),
                    orderBy: [desc(agencyCronJobRun.createdAt)],
                    columns: {
                        id: true,
                        source: true,
                        status: true,
                        scanned: true,
                        sent: true,
                        skipped: true,
                        failed: true,
                        summary: true,
                        lastError: true,
                        startedAt: true,
                        finishedAt: true,
                        heartbeatAt: true,
                        createdAt: true,
                        triggeredByUserId: true,
                    },
                }),
                getRenewalReminderCronSetting(),
            ]);

            const isRunning = Boolean(active && !active.isStale);

            return {
                enabled: setting.enabled,
                isRunning,
                isStale: Boolean(active?.isStale),
                activeRunId: active?.id ?? null,
                schedule,
                latestRun: latest
                    ? {
                            ...latest,
                            summary: latest.summary ?? null,
                            lastError: latest.lastError ?? null,
                            startedAt: latest.startedAt ?? null,
                            finishedAt: latest.finishedAt ?? null,
                            heartbeatAt: latest.heartbeatAt ?? null,
                            triggeredByUserId: latest.triggeredByUserId ?? null,
                        }
                    : null,
            };
        }),

    /** Agency-only: paginated history of renewal reminder cron runs. */
    listRenewalReminderCronRuns: protectedProcedure
        .input(
            z
                .object({
                    limit: z.number().int().min(1).max(100).optional().default(30),
                    cursor: z.string().optional(),
                })
                .optional(),
        )
        .query(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencyUserRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can list renewal reminder cron runs",
                });
            }

            const { SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY } = await import(
                "../lib/subscription-renewal-reminders"
            );
            const { agencyCronJobRun } = await import("@npanel/db/schema/agency-cron-jobs");
            const limit = input?.limit ?? 30;

            const clauses: SQL[] = [
                eq(agencyCronJobRun.jobKey, SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY),
            ];
            if (input?.cursor) {
                clauses.push(
                    sql`${agencyCronJobRun.createdAt} < (
            select created_at from agency_cron_job_run where id = ${input.cursor}
          )`,
                );
            }

            const rows = await db
                .select({
                    id: agencyCronJobRun.id,
                    source: agencyCronJobRun.source,
                    status: agencyCronJobRun.status,
                    scanned: agencyCronJobRun.scanned,
                    sent: agencyCronJobRun.sent,
                    skipped: agencyCronJobRun.skipped,
                    failed: agencyCronJobRun.failed,
                    batchCount: agencyCronJobRun.batchCount,
                    summary: agencyCronJobRun.summary,
                    lastError: agencyCronJobRun.lastError,
                    startedAt: agencyCronJobRun.startedAt,
                    finishedAt: agencyCronJobRun.finishedAt,
                    heartbeatAt: agencyCronJobRun.heartbeatAt,
                    createdAt: agencyCronJobRun.createdAt,
                    triggeredByUserId: agencyCronJobRun.triggeredByUserId,
                    qstashMessageId: agencyCronJobRun.qstashMessageId,
                })
                .from(agencyCronJobRun)
                .where(and(...clauses))
                .orderBy(desc(agencyCronJobRun.createdAt))
                .limit(limit + 1);

            const hasMore = rows.length > limit;
            const page = hasMore ? rows.slice(0, limit) : rows;
            return {
                runs: page,
                nextCursor: hasMore ? page[page.length - 1]?.id ?? null : null,
            };
        }),

    /** Agency-only: one cron run with per-subscription item logs. */
    getRenewalReminderCronRun: protectedProcedure
        .input(z.object({ runId: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencyUserRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can view renewal reminder cron runs",
                });
            }

            const { SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY } = await import(
                "../lib/subscription-renewal-reminders"
            );
            const { agencyCronJobRun, agencyCronJobRunItem } = await import(
                "@npanel/db/schema/agency-cron-jobs"
            );

            const run = await db.query.agencyCronJobRun.findFirst({
                where: and(
                    eq(agencyCronJobRun.id, input.runId),
                    eq(agencyCronJobRun.jobKey, SUBSCRIPTION_RENEWAL_REMINDERS_JOB_KEY),
                ),
            });
            if (!run) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Cron run not found" });
            }

            const items = await db
                .select()
                .from(agencyCronJobRunItem)
                .where(eq(agencyCronJobRunItem.runId, input.runId))
                .orderBy(desc(agencyCronJobRunItem.createdAt))
                .limit(500);

            return { run, items };
        }),

    setRenewalReminderCronEnabled: protectedProcedure
        .input(z.object({ enabled: z.boolean() }))
        .mutation(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencyUserRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can change the renewal reminder cron",
                });
            }
            const { setRenewalReminderCronEnabled } = await import(
                "../lib/subscription-renewal-reminders"
            );
            return setRenewalReminderCronEnabled(input.enabled, ctx.session.user.id);
        }),

    listRenewalReminderCronActivity: protectedProcedure
        .input(
            z
                .object({
                    limit: z.number().int().min(1).max(100).optional().default(40),
                })
                .optional(),
        )
        .query(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencyUserRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can view renewal reminder cron activity",
                });
            }
            const { listRenewalReminderCronActivity } = await import(
                "../lib/subscription-renewal-reminders"
            );
            const items = await listRenewalReminderCronActivity(input?.limit ?? 40);
            return { items };
        }),

    /** Agency super admin: current Zeepo AI token balance for a subscription. */
    getZeepoAiWallet: protectedProcedure
        .input(z.object({ subscriptionId: z.string().min(1) }))
        .query(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencySuperAdminRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ super admins can view Zeepo AI token wallets",
                });
            }
            const {
                getZeepoAiWalletForSubscription,
                formatZeepoAiTokenBalance,
            } = await import("../lib/zeepo-ai-tokens");
            const wallet = await getZeepoAiWalletForSubscription(input.subscriptionId);
            return {
                ...wallet,
                tokensLabel: formatZeepoAiTokenBalance(wallet.tokens),
            };
        }),

    /** Agency super admin: add or remove tokens on a Zeepo AI subscription. */
    adjustZeepoAiWallet: protectedProcedure
        .input(
            z.object({
                subscriptionId: z.string().min(1),
                tokens: z.number().positive().max(1_000_000),
                direction: z.enum(["add", "remove"]),
                reason: z.string().trim().max(500).optional(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencySuperAdminRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ super admins can adjust Zeepo AI tokens",
                });
            }
            const { adjustZeepoAiTokensForSubscription } = await import("../lib/zeepo-ai-tokens");
            return adjustZeepoAiTokensForSubscription({
                subscriptionId: input.subscriptionId,
                actorUserId: ctx.session.user.id,
                tokens: input.tokens,
                direction: input.direction,
                reason: input.reason,
            });
        }),

    /** Agency super admin: token add/remove history for a Zeepo AI subscription. */
    listZeepoAiWalletLogs: protectedProcedure
        .input(
            z.object({
                subscriptionId: z.string().min(1),
                limit: z.number().int().min(1).max(100).optional(),
            }),
        )
        .query(async ({ ctx, input }) => {
            if (!ctx.session?.user?.id) {
                throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
            }
            if (!isAgencySuperAdminRole(ctx.session.user.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ super admins can view Zeepo AI token logs",
                });
            }
            const { listZeepoAiWalletLogsForSubscription } = await import("../lib/zeepo-ai-tokens");
            return listZeepoAiWalletLogsForSubscription({
                subscriptionId: input.subscriptionId,
                limit: input.limit,
            });
        }),
});
