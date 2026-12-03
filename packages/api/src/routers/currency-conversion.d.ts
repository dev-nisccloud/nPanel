export declare const currencyConversionRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("..").Context;
    meta: object;
    errorShape: {
        message: string;
        data: {
            stack: string | undefined;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    getSupportedCurrencies: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            code: string;
            name: string;
            symbol: string;
        }[];
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    getExchangeRates: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            baseCurrency?: string | undefined;
        };
        output: {
            success: boolean;
            data?: {
                base: string;
                rates: Record<string, number>;
                timestamp: number;
            } | undefined;
            error?: string | undefined;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    /**
     * Drops cached rates for the base currency, fetches fresh rates from the provider,
     * rewrites cache, and returns the new payload. Use from UI “refresh” on converter nodes.
     */
    refreshExchangeRates: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            baseCurrency?: string | undefined;
        };
        output: {
            success: boolean;
            data?: {
                base: string;
                rates: Record<string, number>;
                timestamp: number;
            } | undefined;
            error?: string | undefined;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    convertPrices: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            prices: {
                amount: number;
                currency: string;
            }[];
            targetCurrency: string;
        };
        output: {
            success: boolean;
            data?: {
                originalAmount: number;
                convertedAmount: number;
                rate: number;
                currency: string;
            }[] | undefined;
            error?: string | undefined;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    getApiConfigStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            apiKeyConfigured: boolean;
            apiTier: "free" | "paid";
            apiEndpoint: string;
            monthlyLimit: number;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    getCacheStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            redisConnected: boolean;
            cacheKeys: string[];
            lastFetchTime?: number | undefined;
            cacheAge?: string | undefined;
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
    getApiUsageStatus: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            currentUsage: number;
            monthlyLimit: number;
            usagePercentage: number;
            status: "warning" | "normal" | "critical";
        };
        meta: object;
        errorShape: {
            message: string;
            data: {
                stack: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
            };
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
    }>;
}>>;
