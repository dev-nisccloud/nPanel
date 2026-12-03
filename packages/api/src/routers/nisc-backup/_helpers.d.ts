import { z } from "zod";
/** JetBackup 5 backup type: Accounts */
export declare const NISC_BACKUP_BACKUP_TYPE_ACCOUNTS = 1;
/** JetBackup 5 contains flags (binary). Full account = 511. */
export declare const NISC_BACKUP_CONTAINS: {
    readonly PanelConfig: 1;
    readonly Homedir: 2;
    readonly Databases: 4;
    readonly Emails: 8;
    readonly CronJobs: 16;
    readonly DnsZones: 32;
    readonly SslCertificates: 64;
    readonly DatabaseUsers: 128;
    readonly FtpAccounts: 256;
    readonly FullAccount: 511;
};
/** JetBackup 5 contains: full account (all components) */
export declare const NISC_BACKUP_CONTAINS_FULL_ACCOUNT: 511;
/** NiscBackup queue group type: restore */
export declare const NISC_BACKUP_QUEUE_TYPE_RESTORE = 2;
/** NiscBackup queue group type: download */
export declare const NISC_BACKUP_QUEUE_TYPE_DOWNLOAD = 4;
export declare const listSchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodNumber>;
    limit: z.ZodOptional<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    orderby: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodEnum<{
        asc: "asc";
        desc: "desc";
    }>>;
}, z.core.$strip>;
export declare const idSchema: z.ZodObject<{
    _id: z.ZodString;
}, z.core.$strip>;
export declare const restoreQueueOptionsSchema: z.ZodObject<{
    merge: z.ZodOptional<z.ZodBoolean>;
    terminate: z.ZodOptional<z.ZodBoolean>;
    suspend: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const queueItemSchema: z.ZodObject<{
    parent_id: z.ZodString;
    type: z.ZodNumber;
    item_id: z.ZodOptional<z.ZodString>;
    username: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare function buildAddQueueItemsParams(input: {
    type: number;
    snapshot_id?: string;
    items?: string[];
    merge?: boolean;
    terminate?: boolean;
    suspend?: boolean;
}): Record<string, unknown>;
export declare function niscBackupCall<T = unknown>(functionName: string, params?: Record<string, unknown>): Promise<T>;
export declare function niscBackupCallSafe<T = unknown>(functionName: string, params?: Record<string, unknown>): Promise<import("../../lib/nisc-backup/client").NiscBackupResult<T>>;
export declare function niscBackupDateMs(value: unknown): number;
export declare function sortByDateDesc<T>(items: T[], getDate: (item: T) => unknown): T[];
/** JetBackup 5 list sort: 1 = oldest first, -1 = newest first. */
export declare function jetBackupNewestFirst(input: {
    orderby?: string;
    order?: "asc" | "desc";
} & Record<string, unknown>, defaultField: string): Record<string, unknown>;
export declare function parseNiscBackupNumber(value: unknown): number | undefined;
/** JetBackup booleans are 1/0; empty YAML fields often arrive as false, null, or "". */
export declare function isJetBackupFlagOn(value: unknown): boolean;
export declare function extractList(data: unknown, keys?: string[]): unknown[];
