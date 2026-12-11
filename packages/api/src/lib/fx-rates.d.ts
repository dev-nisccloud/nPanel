export type FxRateSnapshot = {
    sourceCurrency: string;
    targetCurrency: string;
    rate: number;
    provider: "ExchangeRate-API" | "IDENTITY";
    retrievedAt: number;
    expiresAt: number;
};
export declare function getAuthoritativeFxRate(sourceCurrency: string, targetCurrency: string): Promise<FxRateSnapshot>;
export declare function convertWithFxSnapshot(amount: number, snapshot: FxRateSnapshot): number;
