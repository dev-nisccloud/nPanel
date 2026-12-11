export * from "./seo-suite-entitlement-rules";
export type TeamSeoEntitlement = {
    subscriptionId: string;
    subscriptionDate: Date | null;
    usage: Map<string, {
        id: string;
        credits: string;
    }>;
};
/** Active SEO subscription for the team, newest first, with its usage rows. */
export declare function loadTeamSeoEntitlement(teamId: string): Promise<TeamSeoEntitlement | null>;
/** SEO data credits used in the current billing period (reserves minus refunds). */
export declare function getSeoDataCreditsUsage(entitlement: TeamSeoEntitlement): Promise<{
    limit: number | null;
    used: number;
    periodStart: Date;
}>;
export type SeoCreditReservation = {
    subscriptionUsageId: string;
    amount: number;
    action: string;
};
export declare class SeoCreditsError extends Error {
}
/**
 * Atomically reserves credits for a paid lookup. The usage row is locked for the duration of the
 * check so concurrent lookups cannot overspend the allowance.
 */
export declare function reserveSeoDataCredits(params: {
    entitlement: TeamSeoEntitlement;
    userId: string;
    procedure: string;
    cost: number;
    projectId: string;
}): Promise<SeoCreditReservation>;
/** Returns reserved credits when the lookup failed, so customers only pay for completed work. */
export declare function refundSeoDataCredits(reservation: SeoCreditReservation, userId: string, reason: string): Promise<void>;
