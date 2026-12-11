import { type WhoisResult } from "./whois/rdap-client";
/** User-facing transfer check status for the UI. */
export type TransferStatus = "available" | "locked" | "ready" | "pending_check" | "reserved" | "unavailable";
export type TransferProvider = "kenic" | "openprovider";
/** Something that stops the transfer today; each code has fixed customer guidance in the UI. */
export type TransferBlockerCode = "registrar_lock" | "registry_lock" | "recently_registered" | "recently_transferred" | "pending_transfer" | "redemption" | "pending_delete";
export type TransferWarningCode = "expired" | "expiring_soon";
/** Public registry (RDAP) facts shown before checkout. Null when the registry did not answer. */
export type TransferDetails = {
    registrar: string | null;
    registrarUrl: string | null;
    registeredAt: string | null;
    expiresAt: string | null;
    lastTransferredAt: string | null;
    /** Registry status values, e.g. "client transfer prohibited". */
    statuses: string[];
    blockers: TransferBlockerCode[];
    warnings: TransferWarningCode[];
    /** When the 60-day window after registration or the last transfer ends. */
    eligibleFrom: string | null;
    checkedAt: string;
};
export type CheckTransferResult = {
    transferStatus: TransferStatus;
    transferrable: boolean;
    provider: TransferProvider | null;
    domain: string;
    name: string | null;
    extension: string | null;
    price: number | null;
    currency: string | null;
    createPrice?: number | null;
    createCurrency?: string | null;
    error: string | null;
    details?: TransferDetails | null;
};
/** Turn an RDAP record into blockers and warnings. */
export declare function buildTransferDetails(whois: WhoisResult, opts?: {
    now?: number;
}): TransferDetails;
export declare function parseTransferDomain(input: string): {
    name: string;
    extension: string;
    full: string;
} | null;
/**
 * Check if a domain can be transferred and resolve provider pricing.
 * Shared by the domain transfer page and storefront cart upsell quotes.
 */
export declare function checkDomainTransferEligibility(domain: string): Promise<CheckTransferResult>;
