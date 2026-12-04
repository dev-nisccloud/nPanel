/** Stable catalog ids for the Nisc Storage product. Quota bytes are decimal. File caps are 1024-based. */
export declare const NISC_STORAGE_PRODUCT_ID = "nisc_storage";
export declare const NISC_STORAGE_PLAN_IDS: {
    readonly gb50: "nisc_storage_50gb";
    readonly gb500: "nisc_storage_500gb";
    readonly tb1: "nisc_storage_1tb";
};
export declare const NISC_STORAGE_COMMERCIAL_CAPACITY_BYTES = "11000000000000";
export type NiscStoragePlanSeed = {
    id: string;
    name: string;
    description: string;
    quotaBytes: string;
    maxObjectBytes: string;
    quotaLabel: string;
    fileLabel: string;
    sortOrder: number;
    isPopular?: boolean;
    isRecommended?: boolean;
};
export declare const NISC_STORAGE_PLAN_SEEDS: readonly NiscStoragePlanSeed[];
export declare const NISC_STORAGE_LIVE_STATUSES: readonly ["PROVISIONING", "PROVISIONING_FAILED", "ACTIVE", "SUSPENDED", "PENDING_DELETION"];
export declare const NISC_STORAGE_STATUSES: readonly ["PROVISIONING", "PROVISIONING_FAILED", "ACTIVE", "SUSPENDED", "PENDING_DELETION", "DELETED"];
export type NiscStorageStatus = (typeof NISC_STORAGE_STATUSES)[number];
