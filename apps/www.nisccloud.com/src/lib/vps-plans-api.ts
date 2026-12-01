import { z } from "zod";
import { parseTrpcBatch } from "@/lib/domain-search/api.ts";

// --- Types ---
export const vpsPlanSchema = z.object({
  product_id: z.number().int(),
  product_name: z.union([z.string(), z.null()]).transform((v) =>
    typeof v === "string" && v.trim().length > 0 ? v : "Custom VPS plan"
  ),
  data_center: z.string(),
  location_option_id: z.number().int(),
  stock: z.enum(["available", "limited", "unavailable"]),
  is_vps: z.boolean(),
  is_vds: z.boolean(),
  product_cpu_cores: z.string().optional(),
  product_cpu: z.string().optional(),
  processor_info: z.unknown().optional(),
  product_memory: z.string().optional(),
  product_drive: z.string().optional(),
  product_drive_info: z.unknown().optional(),
  product_bandwidth: z.string().optional(),
  product_hourly_price: z.number().optional(),
  product_monthly_price: z.number().optional(),
  product_on_sale: z.boolean().optional(),
  product_original_price: z.number().optional(),
  product_new: z.boolean().optional(),
});

export type VpsPlan = z.infer<typeof vpsPlanSchema>;

export function inventoryToVpsPlans(inventory: unknown): VpsPlan[] {
  if (!inventory) return [];

  let all: unknown[] = [];
  if (Array.isArray(inventory)) {
    all = inventory;
  } else if (typeof inventory === "object") {
    for (const value of Object.values(inventory as Record<string, unknown>)) {
      if (Array.isArray(value)) all.push(...value);
    }
  }

  return all
    .map((item) => vpsPlanSchema.safeParse(item))
    .filter((r): r is { success: true; data: VpsPlan } => r.success)
    .map((r) => r.data);
}

export type MarginType = "PERCENTAGE" | "FIXED";

export type PricingMargin = {
  marginType: MarginType | null;
  percentageMargin: string | null;
  fixedMargin: string | null;
  roundOff: string | null;
};

export type PricingSettings = {
  base: PricingMargin;
  os: PricingMargin;
  addons: PricingMargin;
};

// --- API ---
const TRPC_BASE = "/api/trpc";

function batchEnvelope(input: unknown): Record<string, unknown> {
  return { "0": input };
}


export async function trpcQuery<T>(procedure: string, input?: unknown, timeoutMs = 30_000): Promise<T> {
  const params = new URLSearchParams({ batch: "1" });
  if (input !== undefined) {
    params.set("input", JSON.stringify(batchEnvelope(input)));
  }
  const res = await fetch(`${TRPC_BASE}/${procedure}?${params}`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  return parseTrpcBatch(res) as T;
}

/** A cold server-catalogue read upstream can take ~20 s; allow headroom before giving up. */
const CATALOG_TIMEOUT_MS = 45_000;
const CATALOG_CACHE_PREFIX = "nisc_catalog:";
const CATALOG_CACHE_MAX_CHARS = 120_000;
const catalogInflight = new Map<string, Promise<unknown>>();

/**
 * Display-only catalogue reads (server plans, facilities, margins, FX): concurrent identical
 * requests share one fetch, and successful answers are reused from sessionStorage for `ttlMs`.
 * Prices are always recalculated server-side by `storefront.cart.quote` before payment.
 */
async function catalogQuery<T extends { success?: boolean }>(
  procedure: string,
  input: unknown,
  ttlMs: number,
  cacheable: (value: T) => boolean = () => true,
): Promise<T> {
  const key = `${CATALOG_CACHE_PREFIX}${procedure}:${JSON.stringify(input ?? null)}`;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const hit = JSON.parse(raw) as { at: number; value: T };
      if (Date.now() - hit.at < ttlMs) return hit.value;
    }
  } catch {
    // unreadable cache entry
  }
  const pending = catalogInflight.get(key) as Promise<T> | undefined;
  if (pending) return pending;
  const request = trpcQuery<T>(procedure, input, CATALOG_TIMEOUT_MS)
    .then((value) => {
      if (value?.success !== false && cacheable(value)) {
        try {
          const entry = JSON.stringify({ at: Date.now(), value });
          // Large pages (dedicated inventory) would crowd out the cart draft kept in the same storage.
          if (entry.length <= CATALOG_CACHE_MAX_CHARS) sessionStorage.setItem(key, entry);
        } catch {
          // storage full or disabled
        }
      }
      return value;
    })
    .finally(() => catalogInflight.delete(key));
  catalogInflight.set(key, request);
  return request;
}

const PLANS_TTL_MS = 5 * 60 * 1000;
const SETTINGS_TTL_MS = 10 * 60 * 1000;
const FACILITIES_TTL_MS = 60 * 60 * 1000;

// --- Shared hosting plans ---

export type SharedHostingPlan = {
  id: string;
  name: string;
  description?: string | null;
  highlights?: string[];
  niscPrice: string | null;
  niscCurrency: string;
  billingCycle: string;
  isPopular: boolean;
  isRecommended: boolean;
  productId: string;
  productName: string;
  featureValues: Array<{ available: boolean; valueOverride: string | null }>;
};

export type ProductFeatureRow = {
  key: string;
  label: string;
  description?: string;
};

export type SharedHostingPricingData = {
  description: string | null;
  plans: SharedHostingPlan[];
  productFeatures: ProductFeatureRow[];
};

type HostingPricingResponse = {
  success?: boolean;
  description?: string | null;
  plans?: SharedHostingPlan[];
  productFeatures?: ProductFeatureRow[];
};

function toHostingPricingData(res: HostingPricingResponse | null | undefined): SharedHostingPricingData {
  return {
    description: res?.description?.trim() || null,
    plans: res?.plans ?? [],
    productFeatures: res?.productFeatures ?? [],
  };
}

type HostingPricingFetcher = () => Promise<SharedHostingPricingData>;

const PROCEDURE_OF_FETCHER = new Map<HostingPricingFetcher, string>();

function hostingPricingFetcher(procedure: string): HostingPricingFetcher {
  const fetcher = async () => toHostingPricingData(await trpcQuery<HostingPricingResponse>(procedure));
  PROCEDURE_OF_FETCHER.set(fetcher, procedure);
  return fetcher;
}

export const fetchSharedHostingPlansPublic = hostingPricingFetcher("products.getHostingPlansForPricing");
export const fetchEmailHostingPlansPublic = hostingPricingFetcher("products.getEmailHostingPlansForPricing");
export const fetchWordPressHostingPlansPublic = hostingPricingFetcher("products.getWordPressPlansForPricing");
export const fetchSeoPlansPublic = hostingPricingFetcher("products.getSeoPlansForPricing");
export const fetchSocialMediaPlansPublic = hostingPricingFetcher("products.getSocialMediaPlansForPricing");
export const fetchEmailMarketingPlansPublic = hostingPricingFetcher("products.getNiscEmailMarketingPlansForPricing");

/** Public, read-only catalogue procedures the prerender fetches once so static HTML carries real prices. */
export const PRERENDER_CATALOGUE_PROCEDURES: readonly string[] = [...PROCEDURE_OF_FETCHER.values()];

/** Build-time catalogue answers keyed by procedure. Only filled during prerender; always empty in the browser. */
export const catalogueSnapshot = new Map<string, unknown>();

/** The prerender's catalogue answer for this fetcher, or null in the browser and when the build could not reach the API. */
export function prerenderedHostingPricing(fetcher: HostingPricingFetcher): SharedHostingPricingData | null {
  if (typeof document !== "undefined") return null;
  const procedure = PROCEDURE_OF_FETCHER.get(fetcher);
  const raw = procedure ? (catalogueSnapshot.get(procedure) as HostingPricingResponse | undefined) : undefined;
  const data = raw ? toHostingPricingData(raw) : null;
  return data && data.plans.length > 0 ? data : null;
}

export type ZepoTokenPack = {
  id: string;
  name: string;
  description: string | null;
  tokens: number;
  price: string;
  currency: string;
  isPopular: boolean;
};

export async function fetchZepoTokenPacksPublic(): Promise<{ welcomeTokenGrant: number; packs: ZepoTokenPack[] }> {
  return trpcQuery("products.getZeepoAiTokenPacksForPricing");
}

// --- Specific fetchers ---

/** Paginated Hivelocity inventory as returned by the public plan endpoints. */
type InventoryPageResponse = {
  success: boolean;
  data?: { items?: unknown[]; nextCursor?: number | null } | null;
};

/** Raw margin settings row; fields are optional because the admin may not have configured every tier. */
type RawPricingSettings = Partial<{
  marginType: MarginType | null;
  percentageMargin: string | null;
  fixedMargin: string | null;
  roundOff: string | null;
  osMarginType: MarginType | null;
  osPercentageMargin: string | null;
  osFixedMargin: string | null;
  osRoundOff: string | null;
  addonsMarginType: MarginType | null;
  addonsPercentageMargin: string | null;
  addonsFixedMargin: string | null;
  addonsRoundOff: string | null;
}>;

/** An empty inventory page is usually a cold or failed upstream read; never pin it in the session cache. */
const hasInventory = (res: InventoryPageResponse) => (res.data?.items?.length ?? 0) > 0;

export async function fetchVpsPlansPublic(cursor: number = 0, limit: number = 24) {
  const res = await catalogQuery<InventoryPageResponse>(
    "hivelocity.publicGetVpsPlans",
    { limit, cursor, location: "MAIN" },
    PLANS_TTL_MS,
    hasInventory,
  );

  if (!res.success) throw new Error("Failed to fetch VPS plans");

  const items = res.data?.items ?? [];
  return {
    plans: inventoryToVpsPlans({ FLAT: items }),
    nextCursor: res.data?.nextCursor ?? null,
  };
}

export async function fetchVdsPlansPublic(cursor: number = 0, limit: number = 24) {
  const res = await catalogQuery<InventoryPageResponse>(
    "hivelocity.publicGetVdsPlans",
    { limit, cursor, location: "MAIN" },
    PLANS_TTL_MS,
    hasInventory,
  );

  if (!res.success) throw new Error("Failed to fetch VDS plans");

  const items = res.data?.items ?? [];
  return {
    plans: inventoryToVpsPlans({ FLAT: items }), // Can reuse VpsPlan schema/type
    nextCursor: res.data?.nextCursor ?? null,
  };
}

export async function fetchDedicatedPlansPublic(cursor: number = 0, limit: number = 24) {
  const res = await catalogQuery<InventoryPageResponse>(
    "hivelocity.publicGetDedicatedServerPlans",
    { limit, cursor, location: "MAIN" },
    PLANS_TTL_MS,
    hasInventory,
  );

  if (!res.success) throw new Error("Failed to fetch dedicated plans");

  const items = res.data?.items ?? [];
  return {
    plans: inventoryToVpsPlans({ FLAT: items }), // Reusing schema since fields are identical
    nextCursor: res.data?.nextCursor ?? null,
  };
}

export type Facility = {
  code: string;
  title: string;
  // other fields omitted
};

export async function fetchFacilitiesPublic(): Promise<Facility[]> {
  try {
    const res = await catalogQuery<{ success: boolean; data: Facility[] }>(
      "hivelocity.publicGetFacilities",
      undefined,
      FACILITIES_TTL_MS,
    );
    if (!res.success) return [];
    return res.data || [];
  } catch (e) {
    console.error("Failed to fetch facilities:", e);
    return [];
  }
}

export async function fetchVpsPricingSettings(
  productType: "VPS" | "VDS" | "DEDICATED_SERVERS" = "VPS",
): Promise<PricingSettings | null> {
  const res = await catalogQuery<{ success: boolean; data: RawPricingSettings | null }>(
    "hivelocityPricingSettings.get",
    { productType },
    SETTINGS_TTL_MS,
  );
  if (!res.success || !res.data) return null;
  const raw = res.data;
  return {
    base: {
      marginType: raw.marginType ?? null,
      percentageMargin: raw.percentageMargin ?? null,
      fixedMargin: raw.fixedMargin ?? null,
      roundOff: raw.roundOff ?? null,
    },
    os: {
      marginType: raw.osMarginType ?? null,
      percentageMargin: raw.osPercentageMargin ?? null,
      fixedMargin: raw.osFixedMargin ?? null,
      roundOff: raw.osRoundOff ?? null,
    },
    addons: {
      marginType: raw.addonsMarginType ?? null,
      percentageMargin: raw.addonsPercentageMargin ?? null,
      fixedMargin: raw.addonsFixedMargin ?? null,
      roundOff: raw.addonsRoundOff ?? null,
    },
  };
}

export async function fetchExchangeRatesPublic(): Promise<number | null> {
  const res = await catalogQuery<{ success: boolean; data: { rates?: Record<string, number> } | null }>(
    "publicPricing.getExchangeRatesPublic",
    { baseCurrency: "USD" },
    SETTINGS_TTL_MS,
  );
  if (!res.success || !res.data) return null;
  const kes = res.data.rates?.KES;
  return typeof kes === "number" && Number.isFinite(kes) ? kes : null;
}

/**
 * Margin, FX and facility names for a server catalogue, loaded independently so one failed read
 * never hides the inventory. A missing margin or rate leaves prices unset rather than showing cost.
 */
export async function fetchComputePricingContext(productType: "VPS" | "VDS" | "DEDICATED_SERVERS") {
  const [settings, rate, facilities] = await Promise.allSettled([
    fetchVpsPricingSettings(productType),
    fetchExchangeRatesPublic(),
    fetchFacilitiesPublic(),
  ]);
  return {
    settings: settings.status === "fulfilled" ? settings.value : null,
    rate: rate.status === "fulfilled" ? rate.value : null,
    facilities: facilities.status === "fulfilled" ? facilities.value : [],
  };
}

/** Shown when the live server inventory cannot be read; the raw fetch error is not useful to visitors. */
export const COMPUTE_INVENTORY_ERROR =
  "We could not load live server availability just now. Please try again in a moment.";

// --- Math ---
export function applyMarginWith(margin: PricingMargin | null, priceUsd: number) {
  if (!margin || !Number.isFinite(priceUsd)) return { original: priceUsd, final: priceUsd, marginAmount: 0 };

  let marginAmount = 0;
  let final = priceUsd;

  if (margin.marginType === "PERCENTAGE" && margin.percentageMargin) {
    const p = Number.parseFloat(margin.percentageMargin);
    if (Number.isFinite(p)) {
      marginAmount = (priceUsd * p) / 100;
      final = priceUsd + marginAmount;
    }
  } else if (margin.marginType === "FIXED" && margin.fixedMargin) {
    const f = Number.parseFloat(margin.fixedMargin);
    if (Number.isFinite(f)) {
      marginAmount = f;
      final = priceUsd + marginAmount;
    }
  }

  if (margin.roundOff) {
    const ro = Number.parseFloat(margin.roundOff);
    if (Number.isFinite(ro) && ro > 0) {
      final = Math.ceil(final / ro) * ro;
      marginAmount = final - priceUsd;
    }
  }

  return { original: priceUsd, final, marginAmount };
}

export type HivelocityOsFeatures = {
  sshKey?: boolean;
  postInstall?: boolean;
  cloudInit?: boolean;
};

export type HivelocityOsOption = {
  id: number;
  name: string;
  monthlyPriceUsd: number;
  tags?: string[];
  expressions?: string[];
  operatingSystemFeatures?: HivelocityOsFeatures | null;
};

export type HivelocityAddonOption = {
  id: number;
  name: string;
  group: string;
  monthlyPriceUsd: number;
  tags?: string[];
  expressions?: string[];
  operatingSystemFeatures?: HivelocityOsFeatures | null;
};

function parseStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((v) => String(v).trim()).filter(Boolean);
}

function parseOsFeatures(raw: unknown): HivelocityOsFeatures | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Record<string, unknown>;
  return {
    sshKey: f.sshKey === true ? true : f.sshKey === false ? false : undefined,
    postInstall: f.postInstall === true ? true : f.postInstall === false ? false : undefined,
    cloudInit: f.cloudInit === true ? true : f.cloudInit === false ? false : undefined,
  };
}

function parseOptionRow(r: Record<string, unknown>, group: string): Omit<HivelocityAddonOption, "group"> | null {
  const id = Number(r.id);
  const name = String(r.name ?? r.optionName ?? r.operatingSystem ?? "").trim();
  const price = Number(r.monthlyPrice ?? r.monthly_price ?? 0);
  if (!Number.isFinite(id) || !name) return null;
  return {
    id,
    name,
    monthlyPriceUsd: Number.isFinite(price) ? price : 0,
    tags: parseStringArray(r.tags),
    expressions: parseStringArray(r.expressions),
    operatingSystemFeatures: parseOsFeatures(r.operatingSystemFeatures),
  };
}

function normalizeOsList(raw: unknown): HivelocityOsOption[] {
  const rows = Array.isArray(raw) ? raw : [];
  const seen = new Set<number>();
  const result: HivelocityOsOption[] = [];

  for (const row of rows) {
    const r = row as Record<string, unknown>;
    const parsed = parseOptionRow(r, "");
    if (!parsed || seen.has(parsed.id)) continue;
    seen.add(parsed.id);
    result.push(parsed);
  }

  return result;
}

function normalizeAddonOptions(raw: unknown): Record<string, HivelocityAddonOption[]> {
  const grouped: Record<string, HivelocityAddonOption[]> = {};
  const root = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  for (const [group, value] of Object.entries(root)) {
    const rows = Array.isArray(value) ? value : [];
    const seenInGroup = new Set<number>();
    const options = rows
      .map((row) => {
        const r = row as Record<string, unknown>;
        const parsed = parseOptionRow(r, group);
        if (!parsed || seenInGroup.has(parsed.id)) return null;
        seenInGroup.add(parsed.id);
        return { ...parsed, group };
      })
      .filter((r): r is HivelocityAddonOption => r !== null);
    if (options.length) grouped[group] = options;
  }

  return grouped;
}

export async function fetchHivelocityOperatingSystems(productId: number): Promise<HivelocityOsOption[]> {
  const res = await trpcQuery<{ success: boolean; data: unknown }>(
    "hivelocity.publicGetProductOperatingSystems",
    { productId },
  );
  if (!res.success) return [];
  return normalizeOsList(res.data);
}

export async function fetchHivelocityProductOptions(
  productId: number,
): Promise<Record<string, HivelocityAddonOption[]>> {
  const res = await trpcQuery<{ success: boolean; data: unknown }>("hivelocity.publicGetProductOptions", {
    productId,
    groupBy: "upgrade",
  });
  if (!res.success) return {};
  return normalizeAddonOptions(res.data);
}

export function formatOptionPriceKes(
  monthlyUsd: number,
  margin: PricingMargin | null,
  kesRate: number | null,
): string {
  if (monthlyUsd <= 0) return "Included";
  const margined = applyMarginWith(margin, monthlyUsd).final;
  if (kesRate != null) {
    return `KES ${Math.ceil(margined * kesRate).toLocaleString()}/mo`;
  }
  return `$${margined.toFixed(0)}/mo`;
}

/** Billable monthly price in KES (0 when free / no rate). */
export function computeBillableOptionPriceKes(
  monthlyUsd: number,
  margin: PricingMargin | null,
  kesRate: number | null,
): number {
  if (monthlyUsd <= 0) return 0;
  const margined = applyMarginWith(margin, monthlyUsd).final;
  if (kesRate != null) return Math.ceil(margined * kesRate);
  return Math.ceil(margined);
}

export type HivelocitySummaryLine = {
  id: string;
  name: string;
  kind: "os" | "addon";
  priceKes: number;
};

export function computeHivelocitySummaryLines(params: {
  selectedOsId: string;
  selectedOptionIds: number[];
  osList: HivelocityOsOption[];
  addonGroups: Record<string, HivelocityAddonOption[]>;
  pricing: PricingSettings | null;
  kesRate: number | null;
}): HivelocitySummaryLine[] {
  const lines: HivelocitySummaryLine[] = [];

  const selectedOs = params.osList.find((os) => String(os.id) === params.selectedOsId);
  if (selectedOs) {
    const priceKes = computeBillableOptionPriceKes(
      selectedOs.monthlyPriceUsd,
      params.pricing?.os ?? null,
      params.kesRate,
    );
    if (priceKes > 0) {
      lines.push({
        id: `os-${selectedOs.id}`,
        name: selectedOs.name,
        kind: "os",
        priceKes,
      });
    }
  }

  const allAddons = Object.values(params.addonGroups).flat();
  for (const optionId of params.selectedOptionIds) {
    const addon = allAddons.find((a) => a.id === optionId);
    if (!addon) continue;
    const priceKes = computeBillableOptionPriceKes(
      addon.monthlyPriceUsd,
      params.pricing?.addons ?? null,
      params.kesRate,
    );
    if (priceKes > 0) {
      lines.push({
        id: `addon-${addon.id}`,
        name: addon.name,
        kind: "addon",
        priceKes,
      });
    }
  }

  return lines;
}
