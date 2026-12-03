export declare const publicPricingRouter: import("@trpc/server").TRPCBuiltRouter<{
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
    /**
     * Public: kept so older pages keep working. Always a zero margin; see the note above.
     */
    getDefaultMarginConfig: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            success: boolean;
            data: {
                marginType: string | null;
                percentageMargin: string | null;
                fixedMargin: string | null;
                roundOff: string | null;
                id?: string | undefined;
                name?: string | undefined;
                isDefault?: boolean | undefined;
            } | null;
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
     * Public: kept so older pages keep working. Always a zero margin; see the note above.
     */
    getMarginMap: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            success: boolean;
            data: {
                default: {
                    marginType: string | null;
                    percentageMargin: string | null;
                    fixedMargin: string | null;
                    roundOff: string | null;
                    id?: string | undefined;
                    name?: string | undefined;
                    isDefault?: boolean | undefined;
                } | null;
                overrides: Record<string, {
                    marginType: string | null;
                    percentageMargin: string | null;
                    fixedMargin: string | null;
                    roundOff: string | null;
                    id?: string | undefined;
                    name?: string | undefined;
                    isDefault?: boolean | undefined;
                }>;
            } | null;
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
     * Public: get exchange rates only (no conversion).
     */
    getExchangeRatesPublic: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            baseCurrency?: string | undefined;
        } | undefined;
        output: {
            success: boolean;
            data: {
                base: string;
                rates: Record<string, number>;
                timestamp: number;
            } | null;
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
     * Legacy: batch currency conversion. Requires POST/mutation.
     * Prefer getExchangeRatesPublic + client-side math for new usage.
     */
    convertPricesPublic: import("@trpc/server").TRPCMutationProcedure<{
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
}>>;
