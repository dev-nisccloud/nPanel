import {
  NPANEL_APP,
  trpcCredentialedMutation,
  trpcCredentialedQuery,
  trpcMutation,
  trpcQuery,
} from "@/lib/domain-search/api.ts";

export const PLANLESS_PRODUCT_IDS = {
  domain_registration: "nisc-domains",
  domains: "nisc-domains",
  vps: "nisc-vps-hosting",
  vds: "nisc-vds-hosting",
  dedicated_servers: "nisc-dedicated-servers",
} as const;

export type StorefrontBillingCycle =
  | "MONTHLY"
  | "YEARLY"
  | "BIENNIALLY"
  | "TRIENNIALLY"
  | "QUADRENNIALLY";

export type StorefrontCartQuoteRequest = {
  handoff?: string;
  currency?: "KES" | "USD";
  billingCountry?: string;
  transferAuthCode?: string;
  main?: {
    serviceType?: string;
    planId?: string;
    productId?: string;
    planName?: string;
    productName?: string;
    billingCycle?: StorefrontBillingCycle;
    locationName?: string;
    bundleDomains?: string[];
  };
  upsellDomain?: {
    domain: string;
    isExisting?: boolean;
    isTransfer?: boolean;
    provider?: "kenic" | "openprovider";
  };
  upsellHosting?: {
    serviceType: "web_hosting" | "wordpress_hosting" | "email_hosting";
    planId: string;
    billingCycle: StorefrontBillingCycle;
  };
  upsellOutreach?: {
    planId: string;
    billingCycle?: StorefrontBillingCycle;
  };
  hivelocity?: {
    hivelocityProductId: number;
    locationName: string;
    selectedOsId: string;
    selectedOptionIds: number[];
  };
};

export type StorefrontCartQuote = {
  currency: "KES" | "USD";
  quoteToken: string;
  quoteExpiresAt: number;
  sourceCurrency: "KES";
  sourceSubtotal: number;
  sourceTaxAmount: number;
  sourceTotal: number;
  fxRate: number;
  fxProvider: "ExchangeRate-API" | "IDENTITY";
  fxTimestamp: number;
  fxExpiresAt: number;
  taxPolicyId: "STANDARD_VAT" | "EXPORT_ZERO_RATED";
  taxRate: number;
  taxEvidenceMismatch: boolean;
  monthlyPrice: number;
  yearlyPrice: number;
  planName: string;
  productName: string;
  serviceType: string;
  planId?: string;
  productId?: string;
  locationName?: string;
  billingCycle: StorefrontBillingCycle;
  subtotal: number;
  taxAmount: number;
  total: number;
};

export function resolveStorefrontProductId(
  serviceType: string,
  productIdFromUrl?: string,
): string {
  if (productIdFromUrl?.trim()) return productIdFromUrl.trim();
  const mapped = PLANLESS_PRODUCT_IDS[serviceType as keyof typeof PLANLESS_PRODUCT_IDS];
  if (mapped) return mapped;
  return productIdFromUrl ?? "";
}

export async function createStorefrontHandoff(input: {
  serviceType: string;
  planId?: string;
  productId?: string;
  planName?: string;
  productName?: string;
  billingCycle?: StorefrontBillingCycle;
  locationName?: string;
  bundleDomains?: string[];
  transferProvider?: "kenic" | "openprovider";
  providerPriceAmount?: number;
  providerPriceCurrency?: string;
  customerPriceAmount?: number;
  customerPriceCurrency?: string;
}): Promise<{ handoff: string }> {
  return trpcMutation("storefront.cart.createHandoff", input);
}

export async function fetchStorefrontCartQuote(
  input: StorefrontCartQuoteRequest,
): Promise<StorefrontCartQuote> {
  return trpcQuery<StorefrontCartQuote>("storefront.cart.quote", input);
}

export async function sendCheckoutEmailCode(
  email: string,
  captchaToken?: string | null,
): Promise<{ sent: true; expiresInMinutes: number }> {
  return trpcMutation("storefront.auth.sendEmailCode", {
    email,
    ...(captchaToken ? { captchaToken } : {}),
  });
}

export async function verifyCheckoutEmailCode(
  email: string,
  code: string,
): Promise<{ emailProof: string }> {
  return trpcMutation("storefront.auth.verifyEmailCode", { email, code });
}

export async function registerStorefrontCustomer(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  password: string;
  emailProof: string;
  acceptedTermsAndConditions: true;
  planName?: string;
}): Promise<{ storefrontToken: string; teamSlug: string; displayName: string }> {
  return trpcMutation("storefront.auth.register", input);
}

export type StorefrontCheckoutTeam = {
  id: string;
  name: string;
  slug: string;
  role: "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
};

export type StorefrontProfilePrefill = {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

export type StorefrontCheckoutIdentity =
  | { authenticated: false }
  | {
      authenticated: true;
      user: { id: string; name: string; email: string };
      profile: {
        complete: boolean;
        missing: Array<
          | "firstName"
          | "lastName"
          | "phone"
          | "address"
          | "city"
          | "country"
          | "postalCode"
        >;
        prefill: StorefrontProfilePrefill;
      };
      teams: StorefrontCheckoutTeam[];
    };

/** One request: session probe + profile completeness + organizations. */
export async function fetchStorefrontCheckoutIdentity(): Promise<StorefrontCheckoutIdentity> {
  try {
    return await trpcCredentialedQuery<StorefrontCheckoutIdentity>(
      "storefront.auth.checkoutIdentity",
    );
  } catch {
    return { authenticated: false };
  }
}

export async function completeStorefrontProfile(
  input: StorefrontProfilePrefill,
): Promise<{
  complete: boolean;
  missing: string[];
  displayName: string;
  prefill: StorefrontProfilePrefill;
}> {
  return trpcCredentialedMutation("storefront.auth.completeProfile", input);
}

export async function createStorefrontOrganization(name: string): Promise<StorefrontCheckoutTeam> {
  return trpcCredentialedMutation("storefront.auth.createOrganization", { name });
}

export async function issueStorefrontCheckoutToken(teamId: string): Promise<{
  storefrontToken: string;
  teamSlug: string;
}> {
  return trpcCredentialedMutation("storefront.auth.issueCheckoutToken", { teamId });
}

/** nPanel login URL that returns to the landing cart after sign-in. */
export function buildStorefrontSignInUrl(returnTo?: string): string {
  let target = returnTo?.trim() || "";
  if (!target && typeof window !== "undefined") {
    const url = new URL(window.location.href);
    // Open the details step after login so the signed-in checkout UI shows immediately.
    url.searchParams.set("resume", "1");
    target = url.toString();
  }
  const params = new URLSearchParams({ redirect: target });
  return `${NPANEL_APP}/auth/login?${params.toString()}`;
}

/** Call when the customer actually leaves for login; a backup that survives refresh after `resume` is stripped. */
export function markStorefrontCartResumeFromLocation(): void {
  if (typeof window === "undefined") return;
  const handoff = new URL(window.location.href).searchParams.get("h")?.trim();
  if (handoff) persistStorefrontCartResume(handoff);
}

const STOREFRONT_CART_RESUME_KEY = "npanel_storefront_cart_resume";
const STOREFRONT_CART_DRAFT_KEY = "npanel_storefront_cart_draft";
const STOREFRONT_CART_DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

/** Client-only cart options that must survive a full-page login redirect. */
export type StorefrontCartDraft = {
  billingCycle?: StorefrontBillingCycle | null;
  billingCycleUserSet?: boolean;
  selectedDomain?: {
    domain: string;
    priceKes: number;
    isExisting?: boolean;
    isTransfer?: boolean;
    provider?: "kenic" | "openprovider";
  } | null;
  transferAuthCode?: string;
  selectedHostingType?: "web_hosting" | "wordpress_hosting" | "email_hosting" | null;
  selectedHostingPlanInfo?: {
    planId: string;
    name: string;
    monthlyPrice: number;
    yearlyPrice: number;
    currency: string;
  } | null;
  selectedOutreach?: {
    planId: string;
    name: string;
    monthlyPrice: number;
    currency: string;
  } | null;
  outreachBillingCycle?: StorefrontBillingCycle;
  hostingCycles?: Partial<
    Record<"web_hosting" | "wordpress_hosting" | "email_hosting", StorefrontBillingCycle>
  >;
  hivelocityConfig?: {
    hostname: string;
    selectedOsId: string;
    selectedOsName: string;
    hivelocityOsOptionId: number | null;
    selectedOptionIds: number[];
    hivelocityPeriod: "monthly";
    locationName: string;
    hivelocityProductId: number;
    productType: "DEDICATED_SERVERS" | "VPS" | "VDS";
  } | null;
  /** Null follows the recommended default for the order. */
  transferNameservers?: "keep" | "nisc" | null;
};

type StorefrontCartDraftRecord = {
  handoff: string;
  at: number;
  draft: StorefrontCartDraft;
};

export function persistStorefrontCartResume(handoff: string): void {
  if (typeof window === "undefined") return;
  const value = handoff.trim();
  if (!value) return;
  try {
    sessionStorage.setItem(
      STOREFRONT_CART_RESUME_KEY,
      JSON.stringify({ handoff: value, at: Date.now() }),
    );
  } catch {
    // ignore
  }
}

export function peekStorefrontCartResume(handoff: string): boolean {
  if (typeof window === "undefined") return false;
  const expected = handoff.trim();
  if (!expected) return false;
  try {
    const raw = sessionStorage.getItem(STOREFRONT_CART_RESUME_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { handoff?: string; at?: number };
    if (parsed.handoff !== expected) return false;
    // Expire after 2 hours so stale carts don't auto-jump forever.
    if (typeof parsed.at === "number" && Date.now() - parsed.at > STOREFRONT_CART_DRAFT_TTL_MS) {
      sessionStorage.removeItem(STOREFRONT_CART_RESUME_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearStorefrontCartResume(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STOREFRONT_CART_RESUME_KEY);
  } catch {
    // ignore
  }
}

export function persistStorefrontCartDraft(
  handoff: string,
  draft: StorefrontCartDraft,
): void {
  if (typeof window === "undefined") return;
  const value = handoff.trim();
  if (!value) return;
  try {
    const record: StorefrontCartDraftRecord = {
      handoff: value,
      at: Date.now(),
      draft,
    };
    sessionStorage.setItem(STOREFRONT_CART_DRAFT_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
}

const HIVELOCITY_DRAFT_PRODUCT_TYPES = new Set(["DEDICATED_SERVERS", "VPS", "VDS"]);

function sanitizeStorefrontCartDraft(draft: StorefrontCartDraft): StorefrontCartDraft {
  const config = draft.hivelocityConfig;
  if (!config) return draft;
  if (HIVELOCITY_DRAFT_PRODUCT_TYPES.has(config.productType)) return draft;
  return { ...draft, hivelocityConfig: null };
}

export function loadStorefrontCartDraft(handoff: string): StorefrontCartDraft | null {
  if (typeof window === "undefined") return null;
  const expected = handoff.trim();
  if (!expected) return null;
  try {
    const raw = sessionStorage.getItem(STOREFRONT_CART_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StorefrontCartDraftRecord;
    if (parsed.handoff !== expected || !parsed.draft || typeof parsed.draft !== "object") {
      return null;
    }
    if (typeof parsed.at === "number" && Date.now() - parsed.at > STOREFRONT_CART_DRAFT_TTL_MS) {
      sessionStorage.removeItem(STOREFRONT_CART_DRAFT_KEY);
      return null;
    }
    return sanitizeStorefrontCartDraft(parsed.draft);
  } catch {
    return null;
  }
}

export function clearStorefrontCartDraft(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STOREFRONT_CART_DRAFT_KEY);
  } catch {
    // ignore
  }
}

export async function initiateStorefrontStkPush(input: {
  storefrontToken: string;
  phone: string;
  cart: StorefrontCartQuoteRequest;
  quoteToken: string;
  captchaToken?: string;
}): Promise<{ checkoutRequestId: string; message: string }> {
  return trpcMutation("storefront.payment.initiateStkPush", input);
}

export type StorefrontJengaCustomer = {
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  customerPostalCodeZip: string;
  countryCode: string;
};

export async function initiateStorefrontJengaCheckout(input: {
  storefrontToken: string;
  cart: StorefrontCartQuoteRequest;
  quoteToken: string;
  customer: StorefrontJengaCustomer;
  /** Origin of the storefront tab (window.location.origin). */
  returnOrigin: string;
  returnPath?: string;
}): Promise<{
  orderReference: string;
  checkoutUrl: string;
  paymentData: Record<string, string>;
  message: string;
}> {
  return trpcMutation("storefront.payment.initiateJengaCheckout", input);
}

export async function getPaystackAvailability(): Promise<{
  enabled: boolean;
  usdEnabled: boolean;
  kesEnabled: boolean;
}> {
  return trpcQuery("storefront.payment.getPaystackAvailability");
}

export async function initiateStorefrontPaystackCheckout(input: {
  storefrontToken: string;
  cart: StorefrontCartQuoteRequest;
  quoteToken: string;
  email: string;
  captchaToken?: string;
}): Promise<{
  reference: string;
  accessCode: string;
  amount: number;
  currency: "KES" | "USD";
}> {
  return trpcMutation("storefront.payment.initiatePaystackCheckout", input);
}

export async function getStorefrontPaystackPaymentStatus(input: {
  storefrontToken: string;
  reference: string;
}): Promise<{
  status: "PENDING" | "SUCCESS" | "FAILED" | "REJECTED";
  reference: string;
}> {
  return trpcQuery("storefront.payment.getPaystackPaymentStatus", input);
}

export async function getStorefrontJengaPaymentStatus(input: {
  storefrontToken: string;
  orderReference: string;
}): Promise<{
  status: string;
  orderReference: string;
  amount?: string;
  paidAmount?: string | null;
  currency?: string;
  failureReason?: string;
  orderIntent?: {
    cart?: StorefrontCartQuoteRequest;
    planId?: string;
    productId?: string;
    billingCycle?: string;
    primaryDomain?: string;
    quoteToken?: string;
  } | null;
}> {
  return trpcQuery("storefront.payment.getJengaPaymentStatus", input);
}

export function submitJengaPaymentForm(
  checkoutUrl: string,
  paymentData: Record<string, string>,
): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = checkoutUrl;
  form.style.display = "none";
  for (const [key, value] of Object.entries(paymentData)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export async function pollStorefrontPaymentStatus(input: {
  storefrontToken: string;
  checkoutRequestId: string;
}): Promise<{ status: string; failureReason?: string }> {
  return trpcQuery("storefront.payment.pollPaymentStatus", input);
}

export async function queryStorefrontStkPush(input: {
  storefrontToken: string;
  checkoutRequestId: string;
}): Promise<{
  success: true;
  data: {
    resultCode: string;
    resultDesc?: string;
  };
}> {
  return trpcQuery("storefront.payment.queryStkPush", input);
}

export async function createStorefrontOrderFromPayment(input: {
  storefrontToken: string;
  checkoutRequestId: string;
  planId?: string;
  productId: string;
  billingCycle: StorefrontBillingCycle;
  primaryDomain?: string;
  cart?: StorefrontCartQuoteRequest;
  quoteToken: string;
  serverHostname?: string;
  transferNameservers?: "keep" | "nisc";
}): Promise<{ orderId: string; orderNumber: string; teamSlug: string }> {
  return trpcMutation("storefront.orders.createFromPayment", input);
}

export function formatMpesaPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `254${digits.slice(1)}`;
  else if (!digits.startsWith("254")) digits = `254${digits}`;
  return digits;
}

export function generateAccountReference(): string {
  return `NISC${Date.now().toString().slice(-8)}`;
}
