/**
 * Shared TLD margin helpers: normalize extension names, extract from domains,
 * apply PERCENTAGE/FIXED + roundOff, and load default + per-extension overrides.
 */
import { applyMargin, extractExtensionFromDomain, normalizeTldExtension, resolveMarginForExtension, NEUTRAL_MARGIN_CONFIG, NEUTRAL_MARGIN_MAP, type MarginConfig, type MarginMap } from "./tld-margin-math";
export { applyMargin, extractExtensionFromDomain, normalizeTldExtension, resolveMarginForExtension, NEUTRAL_MARGIN_CONFIG, NEUTRAL_MARGIN_MAP, };
export type { MarginConfig, MarginMap };
/** Roles that may own the platform's margin and default-nameserver rows. */
export declare const TLD_SETTING_STAFF_ROLES: readonly ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"];
/**
 * Rows that count for pricing and for default nameservers.
 *
 * Customers can own TLD setting rows of their own (for example a nameserver preference), but a
 * customer's row must never change prices or the nameservers given to other people's domains.
 * A row counts unless its owner exists and is not staff, so rows whose owner was deleted keep
 * working and no price changes silently.
 */
export declare function staffOwnedTldSetting(): import("drizzle-orm").SQL<unknown>;
/** Load platform default + all non-default rows keyed by normalized name. */
export declare function loadMarginMap(): Promise<MarginMap>;
export declare function findOverrideByExtension(extension: string): Promise<MarginConfig | null>;
export declare function findDefaultMargin(): Promise<MarginConfig | null>;
