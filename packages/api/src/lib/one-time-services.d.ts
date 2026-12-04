/** Catch-all catalog product for custom, non-renewable agency services. */
export declare const NISC_ONE_TIME_SERVICES_PRODUCT_ID = "nisc-one-time-services";
export declare const ONE_TIME_SERVICE_TYPE = "one_time_service";
export declare const ONE_TIME_PROGRESS_STATUSES: readonly ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "BLOCKED"];
export type OneTimeProgressStatus = (typeof ONE_TIME_PROGRESS_STATUSES)[number];
/** Insert or reactivate the catch-all one-time services product. */
export declare function ensureOneTimeServicesProduct(): Promise<string>;
