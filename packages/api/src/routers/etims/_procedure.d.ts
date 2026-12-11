/**
 * TEMPORARY — KRA Developer Platform automated certification testing against this API.
 * Set ETIMS_CERTIFICATION_PUBLIC=1 in apps/server/.env (the live app env).
 * Do not load .env.etims-certification here; that file is for cert scripts only.
 * Remove / set to 0 after certification is complete.
 */
export declare const isEtimsCertificationPublic: () => boolean;
export declare const etimsProcedure: import("@trpc/server").TRPCProcedureBuilder<import("../..").Context, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
    message: string;
    data: {
        stack: string | undefined;
        code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
        httpStatus: number;
        path?: string;
    };
    code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
}>;
export declare function skipEtimsAuthChecks(): boolean;
