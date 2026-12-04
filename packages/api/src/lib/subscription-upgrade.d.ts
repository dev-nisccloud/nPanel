/** Service types provisioned on Plesk. Upgrades must switch the live webspace plan. */
export declare const PLESK_UPGRADE_SERVICE_TYPES: Set<string>;
/** Infra upgrades that already have their own provider flow, or are planless. */
export declare const NON_CATALOG_UPGRADE_SERVICE_TYPES: Set<string>;
export declare function isPleskGuid(value: string): boolean;
export declare function parseMoneyAmount(value: string | null | undefined): number | null;
export declare function currentCatalogPrice(params: {
    planPrice?: string | null;
    agreedPrice?: string | null;
}): number;
export type CatalogPlanIdentity = {
    id: string;
    name: string;
    sortOrder: number;
    billingCycle?: string | null;
    pleskServicePlanId?: string | null;
    pleskFilterId?: string | null;
};
export declare function catalogPlanRank(plan: {
    sortOrder?: number | null;
}): number;
/** Plan identity already stored on the subscription (serviceRefs / metadata), never a live Plesk read. */
export declare function extractStoredPlanHints(source: unknown): {
    productPlanId?: string | null;
    pleskPlanId?: string | null;
    pleskPlanGuid?: string | null;
    pleskPlanName?: string | null;
};
/** Resolve the catalog plan the subscription is actually on (plan id / stored service plan), never agreed price. */
export declare function matchCatalogPlanByServiceDetails(plans: CatalogPlanIdentity[], details: {
    productPlanId?: string | null;
    pleskPlanId?: string | null;
    pleskPlanGuid?: string | null;
    pleskPlanName?: string | null;
}): CatalogPlanIdentity | null;
export declare function isHigherCatalogPlan(candidate: CatalogPlanIdentity, current: CatalogPlanIdentity | null): boolean;
export declare function getPleskWebspaceId(sub: {
    serviceRefs?: unknown;
    pleskFilterId?: string | null;
}): number | null;
export declare function toCatalogPlanIdentity(plan: {
    id: string;
    name: string;
    sortOrder: number;
    billingCycle?: string | null;
    pleskServicePlanId?: string | null;
    pleskFilterId?: string | null;
}): CatalogPlanIdentity;
/**
 * Current catalog plan from local rows only: productPlanId, stored service details,
 * then hosting_plan if the subscription is linked. No live Plesk reads.
 */
export declare function resolveCurrentCatalogPlanFromDb(plans: Array<{
    id: string;
    name: string;
    sortOrder: number;
    billingCycle?: string | null;
    pleskServicePlanId?: string | null;
    pleskFilterId?: string | null;
}>, sub: {
    productPlanId?: string | null;
    hostingSubscriptionId?: string | null;
    pleskFilterId?: string | null;
    serviceRefs?: unknown;
    metadata?: unknown;
}): Promise<CatalogPlanIdentity | null>;
