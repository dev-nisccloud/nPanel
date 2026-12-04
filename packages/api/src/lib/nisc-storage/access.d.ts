import { niscStorageResource } from "@npanel/db/schema/nisc-storage";
import { type FolderCapability, type FolderGrant } from "./grants";
export type StorageResource = typeof niscStorageResource.$inferSelect;
export type StorageActor = {
    userId: string;
    role: string | null | undefined;
};
export type StorageAccess = {
    resource: StorageResource;
    scope: "agency" | "owner" | "member";
    memberId: string | null;
    grants: FolderGrant[];
};
export declare function presentResource(row: StorageResource, options: {
    includeBucket: boolean;
    includeAccessKeyId: boolean;
}): {
    id: string;
    kind: string;
    label: string | null;
    teamId: string | null;
    subscriptionId: string | null;
    productPlanId: string | null;
    status: string;
    quotaBytes: string;
    maxObjectBytes: string;
    usedBytes: string;
    encryptionStatus: string;
    quotaSyncStatus: string;
    bucketName: string | null;
    bucketNameSource: string | null;
    accessKeyId: string | null;
    suspendedAt: Date | null;
    deletionScheduledAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
};
export declare function writeStorageAudit(entry: {
    resourceId?: string | null;
    teamId?: string | null;
    actorUserId?: string | null;
    action: string;
    objectKey?: string | null;
    outcome: "ALLOW" | "DENY" | "ERROR";
    detail?: string | null;
}): Promise<void>;
export declare function loadStorageAccess(actor: StorageActor, resourceId: string): Promise<StorageAccess>;
export declare function memberCanSeeStorage(access: StorageAccess, actor: StorageActor): Promise<boolean>;
export declare function assertFileAccess(access: StorageAccess, actor: StorageActor, capability: FolderCapability, objectKey: string): Promise<void>;
