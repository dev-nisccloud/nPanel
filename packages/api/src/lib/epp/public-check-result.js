/** Reduces the internal registry result to the fields that are safe to send to a browser. */
export function toPublicKenicCheckResult(internal) {
    return { normalized: internal.normalized ?? null };
}
/** Plain message for customers; the technical reason is logged on the server instead. */
export const KENIC_CHECK_UNAVAILABLE_MESSAGE = "We could not reach the .ke registry just now. Please try again in a moment.";
