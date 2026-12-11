/**
 * First-party record of how a visitor arrived. Stored in the browser and sent with
 * website forms into the CRM. It is not a contact detail and is not sent to Google.
 */

const FIRST_KEY = "nisc-first-touch";
const LAST_KEY = "nisc-last-touch";
const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;

const SEARCH_HOSTS = ["google.", "bing.", "yahoo.", "duckduckgo.", "baidu.", "yandex.", "ecosia."];
const SOCIAL_HOSTS = [
  "facebook.",
  "instagram.",
  "t.co",
  "twitter.",
  "x.com",
  "linkedin.",
  "tiktok.",
  "youtube.",
  "wa.me",
  "whatsapp.",
  "l.facebook.",
];
const PAID_MEDIUMS = new Set(["cpc", "ppc", "paid", "paidsearch", "paidsocial", "cpm", "display"]);

export type Attribution = {
  channel: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  landing: string;
  referrer: string;
  firstChannel: string;
  firstSource: string;
};

type Touch = {
  channel: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  landing: string;
  referrer: string;
  at: number;
};

function clip(value: string | null, max: number) {
  return (value ?? "").trim().slice(0, max);
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function matchesHost(host: string, roots: string[]) {
  return roots.some((root) => host === root.replace(/\.$/, "") || host.includes(root));
}

/** Classify one landing. Exported for tests. */
export function classifyVisit(input: {
  search: string;
  referrer: string;
  pathname: string;
  now?: number;
}): Touch {
  const params = new URLSearchParams(input.search);
  const source = clip(params.get("utm_source"), 120);
  const medium = clip(params.get("utm_medium"), 80).toLowerCase();
  const campaign = clip(params.get("utm_campaign"), 160);
  const term = clip(params.get("utm_term"), 160);
  const referrer = hostOf(input.referrer);
  const adsClick = ["gclid", "gbraid", "wbraid", "dclid"].some((key) => clip(params.get(key), 20));
  const googleSource = /google/i.test(source) || referrer.startsWith("google.");

  let channel = "Direct";
  let resolvedSource = source;
  let resolvedMedium = medium;

  if (adsClick || params.get("gad_source") || (PAID_MEDIUMS.has(medium) && googleSource)) {
    channel = "Google Ads";
    resolvedSource = source || "google";
    resolvedMedium = medium || "cpc";
  } else if (PAID_MEDIUMS.has(medium)) {
    channel = "Paid ads";
    resolvedSource = source || referrer;
  } else if (medium === "email" || source === "email" || source === "newsletter") {
    channel = "Email";
    resolvedMedium = medium || "email";
  } else if (medium === "social" || matchesHost(referrer, SOCIAL_HOSTS) || matchesHost(source, SOCIAL_HOSTS)) {
    channel = "Social";
    resolvedSource = source || referrer;
    resolvedMedium = medium || "social";
  } else if (source || campaign) {
    channel = "Campaign";
    resolvedMedium = medium || "campaign";
  } else if (matchesHost(referrer, SEARCH_HOSTS)) {
    channel = "Organic search";
    resolvedSource = referrer;
    resolvedMedium = "organic";
  } else if (referrer && !referrer.endsWith("nisccloud.com")) {
    channel = "Referral";
    resolvedSource = referrer;
    resolvedMedium = "referral";
  }

  return {
    channel,
    source: resolvedSource,
    medium: resolvedMedium,
    campaign,
    term,
    landing: clip(input.pathname, 300) || "/",
    referrer,
    at: input.now ?? Date.now(),
  };
}

function readTouch(storage: Storage, key: string): Touch | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Touch;
    if (!parsed || typeof parsed.channel !== "string" || typeof parsed.at !== "number") return null;
    if (Date.now() - parsed.at > NINETY_DAYS_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeTouch(storage: Storage, key: string, touch: Touch) {
  try {
    storage.setItem(key, JSON.stringify(touch));
  } catch {
    // Private mode and blocked storage must not break the page.
  }
}

function visitHasSignal(search: string, referrer: string) {
  const params = new URLSearchParams(search);
  const tagged = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "gclid", "gbraid", "wbraid", "dclid", "gad_source"].some(
    (key) => params.get(key),
  );
  return tagged || Boolean(referrer);
}

/** Remember the first visit for 90 days, and the latest visit that brought the person here. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  const touch = classifyVisit({
    search: window.location.search,
    referrer: document.referrer,
    pathname: window.location.pathname,
  });
  const first = readTouch(localStorage, FIRST_KEY);
  if (!first) writeTouch(localStorage, FIRST_KEY, touch);

  const last = readTouch(sessionStorage, LAST_KEY);
  if (!last || visitHasSignal(window.location.search, document.referrer)) {
    writeTouch(sessionStorage, LAST_KEY, touch);
  }
}

export function getAttribution(): Attribution {
  captureAttribution();
  const empty: Touch = {
    channel: "Direct",
    source: "",
    medium: "",
    campaign: "",
    term: "",
    landing: "",
    referrer: "",
    at: 0,
  };
  const last = (typeof window !== "undefined" && readTouch(sessionStorage, LAST_KEY)) || empty;
  const first = (typeof window !== "undefined" && readTouch(localStorage, FIRST_KEY)) || last;
  return {
    channel: last.channel,
    source: last.source,
    medium: last.medium,
    campaign: last.campaign,
    term: last.term,
    landing: last.landing,
    referrer: last.referrer,
    firstChannel: first.channel,
    firstSource: first.source,
  };
}
