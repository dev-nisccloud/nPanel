export declare const etimsStockRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Retrieve stock movement history.
     * POST /selectStockMoveList
     */
    getStockMovements: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt: string;
        };
        output: {
            success: boolean;
            data: {
                itemList: {
                    itemCd: string;
                    itemNm: string;
                    sarTyCd: string;
                    sarNo: number | null;
                    qty: string;
                    ocrnDt: string;
                    remark: string | null;
                    createdAt: string;
                }[];
                stockList: {
                    itemCd: string;
                    itemNm: string;
                    rsdQty: string | null;
                    updatedAt: string;
                }[];
                kra: unknown;
            };
        } | {
            success: boolean;
            data: {
                itemList: {
                    itemCd: string;
                    itemNm: string;
                    sarTyCd: string;
                    sarNo: number | null;
                    qty: string;
                    ocrnDt: string;
                    remark: string | null;
                    createdAt: string;
                }[];
                stockList: {
                    itemCd: string;
                    itemNm: string;
                    rsdQty: string | null;
                    updatedAt: string;
                }[];
                kra?: undefined;
            };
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
     * Record stock in/out transaction.
     * POST /insertStockIO
     *
     * Must succeed before saveStockMaster. KRA: "Stock IO is empty, consider adding items to the stock IO first."
     */
    sendStockIO: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            stockData: {
                sarNo: number;
                orgSarNo: number;
                regTyCd: string;
                sarTyCd: string;
                ocrnDt: string;
                totItemCnt: number;
                totTaxblAmt: number;
                totTaxAmt: number;
                totAmt: number;
                regrId: string;
                regrNm: string;
                modrId: string;
                modrNm: string;
                itemList: {
                    itemSeq: number;
                    itemCd: string;
                    itemClsCd: string;
                    itemNm: string;
                    pkgUnitCd: string;
                    pkg: number;
                    qtyUnitCd: string;
                    qty: number;
                    prc: number;
                    splyAmt: number;
                    totDcAmt: number;
                    taxblAmt: number;
                    taxTyCd: string;
                    taxAmt: number;
                    totAmt: number;
                    bcd?: string | null | undefined;
                    itemExprDt?: string | null | undefined;
                }[];
                custTin?: string | null | undefined;
                custNm?: string | null | undefined;
                custBhfId?: string | null | undefined;
                remark?: string | null | undefined;
            };
        };
        output: {
            success: boolean;
            data: null;
            errorMessage: string;
        } | {
            success: boolean;
            data: unknown;
            errorMessage?: undefined;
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
     * Update the stock master record with current on-hand quantity.
     * POST /saveStockMaster
     *
     * KRA requires a stock I/O row first. If master is called first (Gava dashboard order),
     * seed an adjustment-in I/O for that item, then retry master.
     */
    saveStockMaster: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            stockMaster: {
                itemCd: string;
                rsdQty: number;
                regrId: string;
                regrNm: string;
                modrId: string;
                modrNm: string;
            };
        };
        output: {
            success: boolean;
            data: unknown;
            errorMessage?: undefined;
        } | {
            success: boolean;
            data: null;
            errorMessage: string;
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
