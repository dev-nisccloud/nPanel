export declare const etimsImportsRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Retrieve imported items from KRA customs system.
     * POST /selectImportItemList
     */
    getImportedItems: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt: string;
        };
        output: {
            success: boolean;
            data: unknown;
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
     * Confirm an imported item and map it to a local item code.
     * POST /updateImportItem
     */
    confirmImportedItem: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            item: {
                taskCd: string;
                dclDe: string;
                itemSeq: number;
                hsCd: string;
                itemClsCd: string;
                itemCd: string;
                imptItemSttsCd: string;
                modrId: string;
                modrNm: string;
                remark?: string | null | undefined;
            };
        };
        output: {
            success: boolean;
            data: unknown;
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
