import { track } from "@vercel/analytics";

import { trackGaEvent } from "./google-analytics.ts";

type EventProperties = Record<string, string | number | boolean | null>;

/** Sends a custom event to Vercel Analytics and, after cookie consent, to Google Analytics. Never pass personal contact data. */
export function trackEvent(name: string, properties?: EventProperties) {
  try {
    track(name, properties);
  } catch {
    // Analytics must never block navigation or form submission.
  }
  try {
    trackGaEvent(name, properties);
  } catch {
    // Same rule for Google Analytics.
  }
}
