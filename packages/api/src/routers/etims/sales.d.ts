export declare const etimsSalesRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Submit a sales transaction to KRA and generate a tax invoice.
     * POST /saveTrnsSalesOsdc
     */
    sendSalesTransaction: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transaction: {
                trdInvcNo: string | number;
                invcNo: number;
                orgInvcNo: number;
                salesTyCd: string;
                rcptTyCd: string;
                salesSttsCd: string;
                cfmDt: string;
                salesDt: string;
                totItemCnt: number;
                taxblAmtA: number;
                taxblAmtB: number;
                taxblAmtC: number;
                taxblAmtD: number;
                taxblAmtE: number;
                taxRtA: number;
                taxRtB: number;
                taxRtC: number;
                taxRtD: number;
                taxRtE: number;
                taxAmtA: number;
                taxAmtB: number;
                taxAmtC: number;
                taxAmtD: number;
                taxAmtE: number;
                totTaxblAmt: number;
                totTaxAmt: number;
                totAmt: number;
                prchrAcptcYn: "Y" | "N";
                regrId: string;
                regrNm: string;
                modrId: string;
                modrNm: string;
                receipt: {
                    rcptPbctDt: string;
                    prchrAcptcYn: "Y" | "N";
                    custTin?: string | null | undefined;
                    custMblNo?: string | null | undefined;
                    trdeNm?: string | null | undefined;
                    adrs?: string | null | undefined;
                    topMsg?: string | null | undefined;
                    btmMsg?: string | null | undefined;
                };
                itemList: {
                    itemSeq: number;
                    itemCd: string;
                    itemNm: string;
                    pkgUnitCd: string;
                    pkg: number;
                    qtyUnitCd: string;
                    qty: number;
                    prc: number;
                    splyAmt: number;
                    dcRt: number;
                    dcAmt: number;
                    taxTyCd: "A" | "B" | "C" | "D" | "E";
                    taxblAmt: number;
                    taxAmt: number;
                    totAmt: number;
                    itemClsCd?: string | null | undefined;
                    bcd?: string | null | undefined;
                    isrccCd?: string | null | undefined;
                    isrccNm?: string | null | undefined;
                    isrcRt?: number | null | undefined;
                    isrcAmt?: number | null | undefined;
                }[];
                custTin?: string | null | undefined;
                custNm?: string | null | undefined;
                pmtTyCd?: string | null | undefined;
                stockRlsDt?: string | null | undefined;
                cnclReqDt?: string | null | undefined;
                cnclDt?: string | null | undefined;
                rfdDt?: string | null | undefined;
                rfdRsnCd?: string | null | undefined;
                remark?: string | null | undefined;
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
    /**
     * Issue a credit note against a prior sale.
     * POST /saveTrnsSalesOsdc (rcptTyCd=R, orgInvcNo=original invoice)
     */
    sendCreditNote: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transaction: {
                trdInvcNo: string | number;
                invcNo: number;
                salesTyCd: string;
                salesSttsCd: string;
                cfmDt: string;
                salesDt: string;
                totItemCnt: number;
                taxblAmtA: number;
                taxblAmtB: number;
                taxblAmtC: number;
                taxblAmtD: number;
                taxblAmtE: number;
                taxRtA: number;
                taxRtB: number;
                taxRtC: number;
                taxRtD: number;
                taxRtE: number;
                taxAmtA: number;
                taxAmtB: number;
                taxAmtC: number;
                taxAmtD: number;
                taxAmtE: number;
                totTaxblAmt: number;
                totTaxAmt: number;
                totAmt: number;
                prchrAcptcYn: "Y" | "N";
                regrId: string;
                regrNm: string;
                modrId: string;
                modrNm: string;
                receipt: {
                    rcptPbctDt: string;
                    prchrAcptcYn: "Y" | "N";
                    custTin?: string | null | undefined;
                    custMblNo?: string | null | undefined;
                    trdeNm?: string | null | undefined;
                    adrs?: string | null | undefined;
                    topMsg?: string | null | undefined;
                    btmMsg?: string | null | undefined;
                };
                itemList: {
                    itemSeq: number;
                    itemCd: string;
                    itemNm: string;
                    pkgUnitCd: string;
                    pkg: number;
                    qtyUnitCd: string;
                    qty: number;
                    prc: number;
                    splyAmt: number;
                    dcRt: number;
                    dcAmt: number;
                    taxTyCd: "A" | "B" | "C" | "D" | "E";
                    taxblAmt: number;
                    taxAmt: number;
                    totAmt: number;
                    itemClsCd?: string | null | undefined;
                    bcd?: string | null | undefined;
                    isrccCd?: string | null | undefined;
                    isrccNm?: string | null | undefined;
                    isrcRt?: number | null | undefined;
                    isrcAmt?: number | null | undefined;
                }[];
                rcptTyCd: "R";
                orgInvcNo: number;
                rfdDt: string;
                rfdRsnCd: "01" | "02" | "03" | "04" | "05" | "06";
                custTin?: string | null | undefined;
                custNm?: string | null | undefined;
                pmtTyCd?: string | null | undefined;
                stockRlsDt?: string | null | undefined;
                cnclReqDt?: string | null | undefined;
                cnclDt?: string | null | undefined;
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
     * POST /selectTrnsSalesList
     */
    getSalesTransactions: import("@trpc/server").TRPCQueryProcedure<{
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
    /** POST /selectInvoiceDetails */
    getInvoiceDetails: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            invcNo: number;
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
     * Reprint as a KRA COPY receipt (CS/CC).
     * POST /saveTrnsSalesOsdc with salesTyCd=C, orgInvcNo=0 for sales copies, no stock release.
     */
    sendCopyReceipt: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            transaction: {
                trdInvcNo: string | number;
                invcNo: number;
                orgInvcNo: number;
                rcptTyCd: string;
                salesSttsCd: string;
                cfmDt: string;
                salesDt: string;
                totItemCnt: number;
                taxblAmtA: number;
                taxblAmtB: number;
                taxblAmtC: number;
                taxblAmtD: number;
                taxblAmtE: number;
                taxRtA: number;
                taxRtB: number;
                taxRtC: number;
                taxRtD: number;
                taxRtE: number;
                taxAmtA: number;
                taxAmtB: number;
                taxAmtC: number;
                taxAmtD: number;
                taxAmtE: number;
                totTaxblAmt: number;
                totTaxAmt: number;
                totAmt: number;
                prchrAcptcYn: "Y" | "N";
                regrId: string;
                regrNm: string;
                modrId: string;
                modrNm: string;
                receipt: {
                    rcptPbctDt: string;
                    prchrAcptcYn: "Y" | "N";
                    custTin?: string | null | undefined;
                    custMblNo?: string | null | undefined;
                    trdeNm?: string | null | undefined;
                    adrs?: string | null | undefined;
                    topMsg?: string | null | undefined;
                    btmMsg?: string | null | undefined;
                };
                itemList: {
                    itemSeq: number;
                    itemCd: string;
                    itemNm: string;
                    pkgUnitCd: string;
                    pkg: number;
                    qtyUnitCd: string;
                    qty: number;
                    prc: number;
                    splyAmt: number;
                    dcRt: number;
                    dcAmt: number;
                    taxTyCd: "A" | "B" | "C" | "D" | "E";
                    taxblAmt: number;
                    taxAmt: number;
                    totAmt: number;
                    itemClsCd?: string | null | undefined;
                    bcd?: string | null | undefined;
                    isrccCd?: string | null | undefined;
                    isrccNm?: string | null | undefined;
                    isrcRt?: number | null | undefined;
                    isrcAmt?: number | null | undefined;
                }[];
                salesTyCd: "C";
                custTin?: string | null | undefined;
                custNm?: string | null | undefined;
                pmtTyCd?: string | null | undefined;
                cnclReqDt?: string | null | undefined;
                cnclDt?: string | null | undefined;
                rfdDt?: string | null | undefined;
                rfdRsnCd?: string | null | undefined;
                remark?: string | null | undefined;
                stockRlsDt?: null | undefined;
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
    listOpenPartials: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            seeds: {
                seedInvcNo: number;
                hasRemaining: boolean;
            }[];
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
    getPartialRemaining: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            seedInvcNo: number;
        };
        output: {
            seedInvcNo: number;
            trdInvcNo: string | null;
            custTin: string | null;
            custNm: string | null;
            pmtTyCd: string | null;
            lines: {
                orderedQty: number;
                invoicedQty: number;
                remainingQty: number;
                inclusivePrc: number;
                dcRt: number;
                id: string;
                seedInvcNo: number;
                trdInvcNo: string | null;
                itemCd: string;
                itemNm: string;
                itemClsCd: string | null;
                pkgUnitCd: string | null;
                qtyUnitCd: string | null;
                taxTyCd: string | null;
                custTin: string | null;
                custNm: string | null;
                pmtTyCd: string | null;
                createdAt: Date;
                updatedAt: Date;
            }[];
            hasRemaining: boolean;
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
    savePartialOrder: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            seedInvcNo: number;
            lines: {
                itemCd: string;
                itemNm: string;
                inclusivePrc: number;
                orderedQty: number;
                invoicedQty: number;
                itemClsCd?: string | null | undefined;
                pkgUnitCd?: string | null | undefined;
                qtyUnitCd?: string | null | undefined;
                taxTyCd?: string | null | undefined;
                dcRt?: number | undefined;
            }[];
            trdInvcNo?: string | null | undefined;
            custTin?: string | null | undefined;
            custNm?: string | null | undefined;
            pmtTyCd?: string | null | undefined;
        };
        output: {
            success: boolean;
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
    applyPartialInvoice: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            seedInvcNo: number;
            lines: {
                itemCd: string;
                invoicedQty: number;
            }[];
        };
        output: {
            success: boolean;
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
