export declare const etimsInitializationRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Initialize the OSCU device with KRA and obtain the cmcKey.
     *
     * Gava Connect sandbox: POST https://sbx.kra.go.ke/etims-oscu/api/v1/initialize
     * Headers:  Authorization + apigee_app_id + tin + bhfId (no cmcKey yet)
     * Body:     { tin, bhfId, dvcSrlNo }
     */
    initializeDevice: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            tin: string;
            dvcSrlNo: string;
            bhfId?: string | undefined;
            isSandbox?: boolean | undefined;
        };
        output: {
            success: boolean;
            cmcKey: string;
            kraInitUrl: string;
            configId: string;
            info: {
                cmcKey?: string;
                taxprNm?: string;
                bhfNm?: string;
                sdcId?: string;
                mrcNo?: string;
            } | null;
            reusedExistingCmcKey: boolean;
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
