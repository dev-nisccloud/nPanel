/**
 * Pure TLD margin maths: no database. Kept apart from tld-margin.ts so it can be tested and reused
 * without loading the database or environment.
 */
/**
 * The margin shown to customers and the public. It adds nothing: customer-facing prices already
 * include the real margin when they leave the server, so the real numbers are never sent out.
 */
export declare const NEUTRAL_MARGIN_CONFIG: MarginConfig;
export declare const NEUTRAL_MARGIN_MAP: MarginMap;
export type MarginConfig = {
    id?: string;
    name?: string;
    marginType: "PERCENTAGE" | "FIXED" | string | null;
    percentageMargin: string | null;
    fixedMargin: string | null;
    roundOff: string | null;
    isDefault?: boolean;
};
export type MarginMap = {
    default: MarginConfig | null;
    overrides: Record<string, MarginConfig>;
};
/** Lowercase, strip leading dots: `.COM` / `com` → `com`. */
export declare function normalizeTldExtension(input: string): string;
/**
 * Extension from a domain: everything after the first label.
 * `example.co.ke` → `co.ke`, `foo.com` → `com`.
 */
export declare function extractExtensionFromDomain(domain: string): string;
/** Same formula as use-domain-pricing / agent pricing. */
export declare function applyMargin(price: number, margin: MarginConfig | null): number;
/** Resolve override for extension/domain, else platform default. */
export declare function resolveMarginForExtension(map: MarginMap, extensionOrDomain: string | undefined | null): MarginConfig | null;
