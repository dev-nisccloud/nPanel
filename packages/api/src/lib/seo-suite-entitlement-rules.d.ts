/**
 * Pure SEO Suite entitlement rules: customer-callable procedures, credit costs per paid lookup and
 * allowance arithmetic. No database access, so they can be unit tested and shared.
 */
/** Active (non-archived) SEO projects a team may create; one project per website. */
export declare const SEO_SUITE_WEBSITES_USAGE_KIND = "seo_suite_websites";
/** Rank-tracked keywords across all of a team's SEO projects. */
export declare const SEO_TRACKED_KEYWORDS_USAGE_KIND = "seo_tracked_keywords";
/** Monthly SEO data credits for customer-run paid lookups. */
export declare const SEO_DATA_CREDITS_USAGE_KIND = "seo_data_credits";
export declare const SEO_CREDIT_RESERVE_ACTION = "SEO_CREDIT_RESERVE";
export declare const SEO_CREDIT_REFUND_ACTION = "SEO_CREDIT_REFUND";
/** Procedures customers may call. Everything else in the SEO Suite stays staff-only. */
export declare const SEO_SUITE_CUSTOMER_PROCEDURES: ReadonlySet<string>;
/**
 * Credits per customer-run paid lookup. One credit is roughly US$0.01 of worst-case DataForSEO cost
 * for the request (published pay-as-you-go rates, Nov 2026), rounded up. Actual vendor cost per call
 * is logged in seo_suite_vendor_usage, so these weights can be recalibrated from real usage.
 * Pending commercial approval together with the per-plan monthly allowance; until a plan grants
 * SEO data credits, customers cannot run paid lookups.
 */
export declare const SEO_SUITE_DATA_CREDIT_COSTS: Readonly<Record<string, number>>;
export declare function seoSuiteProcedureName(path: string): string;
/** null = unlimited; a missing or unparsable value grants nothing. */
export declare function parseUsageLimit(value: string | null | undefined): number | null;
/** Start of the monthly billing period containing `now`, anchored on the subscription date. */
export declare function billingPeriodStart(anchor: Date | null | undefined, now: Date): Date;
export declare function hasCreditsFor(limit: number | null, used: number, cost: number): boolean;
