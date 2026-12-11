/** Optional extended error from EPP result (RFC 5730 extValue). */
export type EppResultExtValue = {
    value?: string;
    reason?: string;
};
/**
 * Logs in ahead of a search (called when a visitor opens the domain page or starts typing).
 * At most once every few minutes per process so bots cannot make us log in repeatedly; never throws.
 */
export declare function warmUpKenic(): Promise<boolean>;
/**
 * KENIC EPP domain check router.
 * Connects, logs in, sends domain:check and returns only the cleaned-up availability rows.
 * The registry's raw reply never leaves the server (this check is public).
 */
export declare const kenicDomainCheckRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../..").Context;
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
     * Gets both registries ready before the visitor presses Search. Takes no input, returns only
     * whether each one is ready, and is throttled per process inside the warm-up helpers.
     */
    warm: import("@trpc/server").TRPCMutationProcedure<{
        input: void;
        output: {
            kenic: boolean;
            openProvider: boolean;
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
     * Check availability of one or more .ke domains.
     * Optionally request pricing via EPP fee extension (RFC 8748); server may return fee:chkData in response.extension.
     * Input: { domains, withFee?, currency?, periodYears? }.
     * Returns `{ normalized }`: one row per domain (and fee data when withFee and the server supports it).
     */
    check: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            domains: string[];
            withFee?: boolean | undefined;
            currency?: string | undefined;
            periodYears?: number | undefined;
            phase?: string | undefined;
            subphase?: string | undefined;
            includeRestoreFee?: boolean | undefined;
        };
        output: import("../../lib/epp/public-check-result").PublicKenicCheckResult;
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
