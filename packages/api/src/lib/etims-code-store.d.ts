import type { EtimsOscuClient, EtimsOscuHeaders } from "./etims-client";
export type EtimsCodeRow = {
    cdCls: string;
    cdClsNm: string;
    cd: string;
    cdNm: string;
    useYn: string;
};
export type EtimsCodeClassSummary = {
    cdCls: string;
    cdClsNm: string;
    count: number;
};
export type EtimsCodeMeta = {
    syncedAt: string;
    totalCount: number;
    classCounts: EtimsCodeClassSummary[];
};
export declare function flattenEtimsCodeList(root: unknown): EtimsCodeRow[];
export declare function codesToKraClsList(rows: EtimsCodeRow[]): {
    cdCls: string;
    cdClsNm: string;
    dtllist: EtimsCodeRow[];
}[];
export declare function getEtimsCodeListFromDb(): Promise<{
    resultCd: string;
    resultMsg: string;
    resultDt: string;
    data: {
        clsList: {
            cdCls: string;
            cdClsNm: string;
            dtllist: EtimsCodeRow[];
        }[];
        codeList: {
            cdCls: string;
            cdClsNm: string;
            cd: string;
            cdNm: string;
            useYn: string;
        }[];
    };
    meta: EtimsCodeMeta;
} | null>;
export declare function getEtimsCodeMeta(): Promise<EtimsCodeMeta | null>;
export declare function listEtimsCodes(input: {
    cdCls?: string;
    search?: string;
    includeUnused?: boolean;
}): Promise<{
    items: EtimsCodeRow[];
    classes: EtimsCodeClassSummary[];
    total: number;
    needsSync: boolean;
    empty: boolean;
    meta: EtimsCodeMeta | null;
}>;
export declare function syncEtimsCodeList(client: EtimsOscuClient, oscu: EtimsOscuHeaders, input?: {
    lastReqDt?: string;
    reset?: boolean;
}): Promise<{
    rowsFetched: number;
    totalSynced: number;
    isComplete: boolean;
    meta: EtimsCodeMeta | null;
}>;
