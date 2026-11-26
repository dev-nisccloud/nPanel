/**
 * Google Analytics 4 for nisccloud.com, using Consent Mode v2.
 * The tag loads on every visit so Google can count the visit without cookies.
 * Analytics and ad cookies stay off until the visitor accepts.
 * Events never include names, emails, phone numbers or form text.
 */

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || "G-R0Z4J1L6WS";
const CONSENT_KEY = "nisc-cookie-consent";

type EventParams = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const DENIED = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

const GRANTED = {
  analytics_storage: "granted",
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
} as const;

let started = false;

export function analyticsConsentGranted() {
  try {
    return localStorage.getItem(CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtagShim() {
    // GA expects the arguments object, not a rest array.
    window.dataLayer?.push(arguments);
  };
}

/**
 * Load the tag immediately. Consent defaults to denied, so no analytics or ad
 * cookie is written until the visitor accepts. A stored Accept is applied
 * before the first hit.
 */
export function loadGoogleAnalytics() {
  if (typeof document === "undefined") return;
  ensureGtag();
  if (started) return;
  started = true;
  window.gtag?.("consent", "default", { ...DENIED, wait_for_update: 500 });
  if (analyticsConsentGranted()) window.gtag?.("consent", "update", GRANTED);
  window.gtag?.("js", new Date());
  window.gtag?.("config", MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

export function applyAnalyticsConsent(accepted: boolean) {
  if (typeof document === "undefined") return;
  loadGoogleAnalytics();
  window.gtag?.("consent", "update", accepted ? GRANTED : DENIED);
}

export function trackPageView() {
  if (!started || !window.gtag) return;
  const page = `${window.location.pathname}${window.location.search}`;
  window.gtag("event", "page_view", {
    page_title: document.title,
    page_location: `${window.location.origin}${page}`,
    page_path: page,
    send_to: MEASUREMENT_ID,
  });
}

/** Custom event. Drop empty values. Callers must not pass contact details or form text. */
export function trackGaEvent(name: string, params?: EventParams) {
  if (!started || !window.gtag) return;
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value == null || value === "") continue;
    clean[key] = value;
  }
  window.gtag("event", name, { ...clean, send_to: MEASUREMENT_ID });
}
