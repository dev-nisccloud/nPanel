import { KENIC_CHECK_FAILED_REASON } from "./kenic-schema.ts";

/** A registry said the name is not available; "couldn't check" is not taken. */
export function isConfirmedTaken(available: boolean, reason?: string | null): boolean {
  return !available && reason !== KENIC_CHECK_FAILED_REASON;
}

/**
 * Registries send their own wording when a name is not available, such as
 * "(00) The domain exists", "Domain exists", "in use" or "In use". Customers
 * should not see that. This turns the raw text into one short plain line, or
 * nothing when we do not recognise it (we never show registry jargon).
 */
export function friendlyTakenReason(reason?: string | null): string | null {
  const text = (reason ?? "").trim().toLowerCase();
  if (!text) return null;
  if (text.includes("reserved")) return "Reserved by the registry";
  if (text.includes("premium")) return "Premium name, not for standard sale";
  if (text.includes("exist") || text.includes("in use") || text.includes("taken") || text.includes("registered")) {
    return "Already registered";
  }
  return null;
}
