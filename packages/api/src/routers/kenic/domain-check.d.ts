import { type DomainCheckNormalized } from "../../lib/epp/domain-check-types";
/** Optional extended error from EPP result (RFC 5730 extValue). */
export type EppResultExtValue = {
    value?: string;
    reason?: string;
};
type KenicCheckResult = {
    loginSuccess: boolean;
    loginResultCode?: string;
    loginResultMsg?: string;
    loginResultExtValue?: EppResultExtValue;
    raw: string;
    parsed: Record<string, unknown> | null;
    normalized?: DomainCheckNormalized | null;
    parseError?: string;
    checkResultCode: string | null;
    checkResultMsg: string | null;
    checkResultExtValue?: EppResultExtValue;
    batched?: boolean;
    batchCount?: number;
};
/**
 * KENIC EPP domain check router.
 * Connects, login, sends domain:check, returns raw and parsed response for type discovery.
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
     * Check availability of one or more .ke domains.
     * Optionally request pricing via EPP fee extension (RFC 8748); server may return fee:chkData in response.extension.
     * Input: { domains, withFee?, currency?, periodYears? }.
     * Returns raw and parsed EPP domain:check response (and fee data when withFee and server supports it).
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
        output: KenicCheckResult;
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
export {};
