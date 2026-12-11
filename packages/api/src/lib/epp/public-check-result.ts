import type { DomainCheckNormalized } from "./domain-check-types";

/**
 * What the public `.ke` availability check sends back to a browser.
 *
 * Only the cleaned-up availability and price rows leave the server. The registry's own reply
 * (raw XML, the parsed copy of it, login result codes and messages) stays on the server because
 * anyone on the internet can call this check without signing in.
 */
export type PublicKenicCheckResult = {
	/** One row per domain asked about; `null` when the registry did not give a usable answer. */
	normalized: DomainCheckNormalized | null;
};

/** Reduces the internal registry result to the fields that are safe to send to a browser. */
export function toPublicKenicCheckResult(internal: {
	normalized?: DomainCheckNormalized | null;
}): PublicKenicCheckResult {
	return { normalized: internal.normalized ?? null };
}

/** Plain message for customers; the technical reason is logged on the server instead. */
export const KENIC_CHECK_UNAVAILABLE_MESSAGE =
	"We could not reach the .ke registry just now. Please try again in a moment.";
