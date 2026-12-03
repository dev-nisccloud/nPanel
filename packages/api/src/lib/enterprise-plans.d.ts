/**
 * Enterprise plans are hidden catalogue plans that only agency staff can sell.
 * Staff set the agreed price on the order; the subscription renews at that price.
 */
export declare const AGENCY_ONLY_PLAN_METADATA_KEY = "agencyOnly";
export declare function isAgencyOnlyPlan(metadata: unknown): boolean;
