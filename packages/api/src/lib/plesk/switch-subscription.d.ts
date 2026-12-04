export declare function resolvePleskServicePlanGuid(pleskServicePlanId: string): Promise<string>;
export declare function loadPleskWebspacePlan(filter: {
    id?: number;
    name?: string;
}): Promise<{
    webspaceId: number | null;
    planGuid: string | null;
    planId: string | null;
    planName: string | null;
} | null>;
/** Live Plesk service plan attached to a webspace (subscriptions dataset). */
export declare function getPleskWebspaceCurrentPlan(webspaceId: number): Promise<{
    planGuid: string | null;
    planId: string | null;
    planName: string | null;
} | null>;
/**
 * Switch a Plesk webspace to another service plan (official switch-subscription).
 * A `problems` table in an ok response is expected — some settings stay at
 * current values when they cannot match the requested plan.
 */
export declare function switchPleskSubscriptionPlan(params: {
    webspaceId: number;
    planGuid: string;
}): Promise<{
    problems: string | null;
}>;
