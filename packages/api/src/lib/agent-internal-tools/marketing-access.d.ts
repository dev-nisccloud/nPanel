export declare function isAgencyMarketingRole(role: string | null | undefined): boolean;
export declare function getAccessibleTeamIds(userId: string): Promise<string[]>;
export type MoneyValue = {
    amount: number | null;
    currency: string;
    display: string | null;
};
/** Canonical money object. Always carry the ad-account native currency. Never FX-convert. */
export declare function money(amount: number | string | null | undefined, currency: string | null | undefined): MoneyValue;
export declare function moneyFromMinorUnits(minor: number | string | null | undefined, currency: string | null | undefined, divisor?: number): MoneyValue;
export declare function moneyFromMicros(micros: number | string | null | undefined, currency: string | null | undefined): MoneyValue;
export declare function isoDate(d: Date): string;
export type ResolvedDateRange = {
    since: string;
    until: string;
    preset: string;
    metaDatePreset: string | null;
};
export declare function resolveMarketingDateRange(input: {
    datePreset?: string | null;
    since?: string | null;
    until?: string | null;
}): ResolvedDateRange;
export declare const AD_ACCOUNT_CURRENCY_RULE = "All money fields (spend, budget, CPC, CPM, cost) are in this ad account's native currency. Never convert to USD, KES, or the team billing currency unless the user explicitly asks, and then label the conversion as an estimate.";
