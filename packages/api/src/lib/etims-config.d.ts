import { eTimsConfiguration } from "@npanel/db/schema/etims";
import { type EtimsClientConfig, type EtimsOscuHeaders, getEtimsClient, type EtimsOscuClient } from "./etims-client";
export { getEtimsClient };
export interface EtimsContext {
    client: EtimsOscuClient;
    oscu: EtimsOscuHeaders;
    isSandbox: boolean;
    /** Device CU ID from initialize. Same for every receipt from this OSCU. */
    sdcId: string | null;
}
/**
 * Build the KRA OSCU base URL for the given environment.
 * Prefers env-specific vars, then legacy ETIMS_BASE_URL, then KRA defaults.
 */
export declare function buildBaseUrl(isSandbox: boolean): string;
/**
 * Build the KRA OAuth token URL for the given environment.
 */
export declare function buildTokenUrl(isSandbox: boolean): string;
/**
 * Build EtimsClientConfig from the live process env (apps/server/.env).
 * Certification/test OAuth lives in .env.etims-certification and is not read here.
 */
export declare function buildClientConfigFromEnv(isSandbox: boolean): EtimsClientConfig;
/**
 * Load the eTIMS configuration from the DB and return a ready-to-use
 * { client, oscu } context object for all OSCU API calls.
 *
 * Throws PRECONDITION_FAILED if the device has not been initialized yet.
 */
export declare function getEtimsContext(): Promise<EtimsContext>;
/** Last loaded device CU ID. Sync fallback for invoice mapping. */
export declare function peekDeviceSdcId(): string | null;
/**
 * CU ID (`sdcId`) is assigned once at device initialize and does not change.
 * Read it from `etims_configuration`. If an older install never stored it,
 * persist it once from initialize, then reuse the saved value.
 */
export declare function loadDeviceSdcId(config?: typeof eTimsConfiguration.$inferSelect | null): Promise<string | null>;
/** Gava item catalog is separate from classic OSCU. `saveItem` often lands on classic. */
export declare function isClassicOscuFallbackError(message: string): boolean;
export declare function createClassicOscuClient(isSandbox: boolean): EtimsOscuClient;
export declare function withClassicOscuFallback<T>(client: EtimsOscuClient, isSandbox: boolean, action: (c: EtimsOscuClient) => Promise<T>, label: string): Promise<T>;
/**
 * Gava `/sendSalesTransaction` checks its own item catalog. Service items are often
 * saved on classic OSCU (`saveItem` fallback), so retry the sale there. Services have
 * no stock — this is an item-list lookup, not stock I/O.
 */
export declare function saveTrnsSalesOnKra(client: EtimsOscuClient, oscu: EtimsOscuHeaders, isSandbox: boolean, transaction: Record<string, unknown>): Promise<unknown>;
/** Gava `/sendPurchaseTransactionInfo` often 400s with a null TestSessionApiLog. */
export declare function insertTrnsPurchaseOnKra(client: EtimsOscuClient, oscu: EtimsOscuHeaders, isSandbox: boolean, purchase: Record<string, unknown>): Promise<unknown>;
