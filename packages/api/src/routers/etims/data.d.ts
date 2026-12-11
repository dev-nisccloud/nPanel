/** Normalized customer shape returned to the UI. */
export type EtimsCustomerLookup = {
    custmTin: string;
    custmNm: string;
    adrs?: string | null;
    telNo?: string | null;
    email?: string | null;
    taxprSttsCd?: string | null;
    source: "kra_registry" | "branch_list";
};
type EtimsTaxpayerInfo = {
    tin: string;
    taxprNm: string;
    taxprSttsCd: string;
    locDesc: string;
    sctrNm: string;
    dstrtNm: string;
    prvncNm: string;
    bhfId: string;
    bhfNm: string;
    bsnsActv: string;
    mgrNm: string;
    mgrTelNo: string;
    mgrEmail: string;
};
/** Normalized branch customer for list/detail UI. */
export type EtimsBranchCustomer = {
    custNo: string;
    custTin: string;
    custNm: string;
    adrs?: string | null;
    telNo?: string | null;
    email?: string | null;
    faxNo?: string | null;
    useYn?: string | null;
    remark?: string | null;
};
export declare const etimsDataRouter: import("@trpc/server").TRPCBuiltRouter<{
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
     * Standard code lists from `etims_code` (never live KRA).
     * `lastReqDt` is ignored; kept so existing callers keep compiling.
     */
    getCodeList: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt?: string | undefined;
        } | undefined;
        output: {
            success: boolean;
            data: {
                clsList: never[];
                codeList: never[];
            };
            source: "db";
            empty: boolean;
            needsSync: boolean;
            errorMessage: string;
        } | {
            success: boolean;
            data: {
                resultCd: string;
                resultMsg: string;
                resultDt: string;
                data: {
                    clsList: {
                        cdCls: string;
                        cdClsNm: string;
                        dtllist: import("../../lib/etims-code-store").EtimsCodeRow[];
                    }[];
                    codeList: {
                        cdCls: string;
                        cdClsNm: string;
                        cd: string;
                        cdNm: string;
                        useYn: string;
                    }[];
                };
                meta: import("../../lib/etims-code-store").EtimsCodeMeta;
            };
            source: "db";
            empty: boolean;
            needsSync: boolean;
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
    /** Code-list metadata and rows from `etims_code` (never live KRA). */
    listCodes: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            cdCls?: string | undefined;
            search?: string | undefined;
            includeUnused?: boolean | undefined;
        } | undefined;
        output: {
            errorMessage: string | undefined;
            items: import("../../lib/etims-code-store").EtimsCodeRow[];
            classes: import("../../lib/etims-code-store").EtimsCodeClassSummary[];
            total: number;
            needsSync: boolean;
            empty: boolean;
            meta: import("../../lib/etims-code-store").EtimsCodeMeta | null;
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
    getCodeMeta: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            success: boolean;
            meta: import("../../lib/etims-code-store").EtimsCodeMeta | null;
            empty: boolean;
            needsSync: boolean;
            errorMessage: string | undefined;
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
    /** Pull `/selectCodeList` from KRA into `etims_code`. */
    syncCodeList: import("@trpc/server").TRPCMutationProcedure<{
        input: {
            reset?: boolean | undefined;
            lastReqDt?: string | undefined;
        } | undefined;
        output: {
            rowsFetched: number;
            totalSynced: number;
            isComplete: boolean;
            meta: import("../../lib/etims-code-store").EtimsCodeMeta | null;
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
    /**
     * Retrieve item classification codes for categorizing products.
     * POST /selectItemClsList
     * @deprecated Prefer getItemClassMeta + listItemClassifications.
     */
    getItemClassList: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt: string;
        };
        output: {
            success: boolean;
            data: null;
            source: "db";
            errorMessage: string;
        } | {
            success: boolean;
            data: {
                resultCd: string;
                resultMsg: string;
                resultDt: string;
                data: {
                    itemClsList: import("../../lib/etims-item-classification-store").EtimsItemClassification[];
                };
                meta: import("../../lib/etims-item-classification-store").EtimsItemClassMeta;
            };
            source: "db";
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
    /** Classification metadata from `etims_item_classification` (never live KRA). */
    getItemClassMeta: import("@trpc/server").TRPCQueryProcedure<{
        input: void;
        output: {
            success: boolean;
            meta: import("../../lib/etims-item-classification-store").EtimsItemClassMeta | null;
            empty: boolean;
            needsSync: boolean;
            allowAutoSync: boolean;
            errorMessage: string | undefined;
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
    /** Paginated, searchable item classifications from the local database. */
    listItemClassifications: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            level: number;
            search?: string | undefined;
            page?: number | undefined;
            pageSize?: number | undefined;
        };
        output: {
            items: import("../../lib/etims-item-classification-store").EtimsItemClassification[];
            total: number;
            page: number;
            pageSize: number;
            totalPages: number;
            needsSync: boolean;
            empty: boolean;
            success: boolean;
            errorMessage?: undefined;
        } | {
            success: boolean;
            items: never[];
            total: number;
            page: number;
            pageSize: number;
            totalPages: number;
            needsSync: boolean;
            empty: boolean;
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
    /** Look up one classification code from the local database. */
    getItemClassification: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            itemClsCd: string;
        };
        output: {
            success: boolean;
            item: import("../../lib/etims-item-classification-store").EtimsItemClassification | null;
            errorMessage?: undefined;
        } | {
            success: boolean;
            item: null;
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
     * Look up a customer by KRA TIN.
     * Gava `/customerPinInfo` often returns *our* taxpayer (Namiri Technology). Prefer a
     * record whose TIN matches the searched PIN, then classic `/selectCustomer`, then the branch list.
     */
    lookupCustomer: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            custmTin: string;
        };
        output: {
            success: boolean;
            data: EtimsCustomerLookup;
        } | {
            success: boolean;
            data: null;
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
     * List customers registered on the active eTIMS branch.
     * POST /selectCustomerList
     */
    getCustomerList: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt?: string | undefined;
        };
        output: {
            success: boolean;
            data: EtimsBranchCustomer[];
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
     * Retrieve KRA notices (announcements, policy changes).
     * POST /selectNoticeList
     */
    getNoticeList: import("@trpc/server").TRPCQueryProcedure<{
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
    /** Dashboard test case: POST /selectNotices */
    getNotices: import("@trpc/server").TRPCQueryProcedure<{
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
     * Taxpayer / branch identity for settings and receipts.
     * Gava `/selectTaxpayerInfo` often returns 000 with an empty body; fall back to
     * `/customerPinInfo` for our own PIN, then the matching row from `/branchList`.
     */
    getTaxPayerInfo: import("@trpc/server").TRPCQueryProcedure<{
        input: {
            lastReqDt?: string | undefined;
        };
        output: {
            success: boolean;
            data: EtimsTaxpayerInfo;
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
export {};
