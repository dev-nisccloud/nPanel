import { type StorageActor, type StorageResource } from "./access";
export type StorageCapacity = {
    commercialBytes: string;
    allocatedBytes: string;
    remainingBytes: string;
    requestedBytes: string | null;
    fits: boolean | null;
};
/** Commercial size, what is already allocated, and whether one more allocation fits. */
export declare function readStorageCapacity(input: {
    quotaBytes?: string;
    productPlanId?: string;
    ignoreResourceId?: string | null;
}): Promise<StorageCapacity>;
export declare function provisionTeamStorage(actor: StorageActor, teamId: string, productPlanId: string, options?: {
    bucketName?: string;
    agreedPrice?: string;
    subscriptionDate?: Date;
    nextRenewalDate?: Date;
    autoRenew?: boolean;
    userId?: string;
}): Promise<{
    resource: {
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        teamId: string | null;
        failureReason: string | null;
        deletedAt: Date | null;
        productPlanId: string | null;
        subscriptionId: string | null;
        label: string | null;
        kind: string;
        suspendedAt: Date | null;
        storageClusterId: string | null;
        bucketName: string;
        bucketNameSource: string;
        iamUserName: string;
        accessKeyId: string | null;
        secretCiphertext: string | null;
        quotaBytes: string;
        maxObjectBytes: string;
        usedBytes: string;
        encryptionStatus: string;
        quotaSyncStatus: string;
        failedStep: string | null;
        correlationId: string;
        credentialsCreatedAt: Date | null;
        credentialsRotatedAt: Date | null;
        deletionScheduledAt: Date | null;
        statusBeforeDeletion: string | null;
        lastHealthCheckAt: Date | null;
        lastUsageSyncAt: Date | null;
    };
    credentials: {
        accessKeyId: string;
        secretAccessKey: string;
    } | null;
}>;
export declare function createInternalStorage(actor: StorageActor, input: {
    bucketName: string;
    label?: string;
    quotaBytes: string;
    maxObjectBytes?: string;
}): Promise<{
    resource: {
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        teamId: string | null;
        failureReason: string | null;
        deletedAt: Date | null;
        productPlanId: string | null;
        subscriptionId: string | null;
        label: string | null;
        kind: string;
        suspendedAt: Date | null;
        storageClusterId: string | null;
        bucketName: string;
        bucketNameSource: string;
        iamUserName: string;
        accessKeyId: string | null;
        secretCiphertext: string | null;
        quotaBytes: string;
        maxObjectBytes: string;
        usedBytes: string;
        encryptionStatus: string;
        quotaSyncStatus: string;
        failedStep: string | null;
        correlationId: string;
        credentialsCreatedAt: Date | null;
        credentialsRotatedAt: Date | null;
        deletionScheduledAt: Date | null;
        statusBeforeDeletion: string | null;
        lastHealthCheckAt: Date | null;
        lastUsageSyncAt: Date | null;
    };
    credentials: {
        accessKeyId: string;
        secretAccessKey: string;
    } | null;
}>;
export declare function updateInternalStorage(actor: StorageActor, resource: StorageResource, input: {
    label?: string;
    quotaBytes?: string;
    maxObjectBytes?: string;
}): Promise<void>;
export declare function changeStoragePlan(actor: StorageActor, resource: StorageResource, productPlanId: string): Promise<void>;
export declare function suspendStorage(actor: StorageActor, resource: StorageResource): Promise<void>;
export declare function resumeStorage(actor: StorageActor, resource: StorageResource): Promise<{
    accessKeyId: string;
    secretAccessKey: string;
}>;
export declare function revealStorageCredentials(actor: StorageActor, resource: StorageResource): {
    accessKeyId: string;
    secretAccessKey: string;
    bucketName: string;
    endpoint: string;
    region: string;
};
export declare function rotateStorageCredentials(actor: StorageActor, resource: StorageResource): Promise<{
    accessKeyId: string;
    secretAccessKey: string;
}>;
export declare function beginStorageDeletion(actor: StorageActor, resource: StorageResource): Promise<void>;
export declare function cancelStorageDeletion(actor: StorageActor, resource: StorageResource): Promise<void>;
export declare function continueStorageDeletion(actor: StorageActor, resource: StorageResource): Promise<{
    complete: boolean;
    deleted: number;
}>;
export declare function deleteStorageImmediately(actor: StorageActor, resource: StorageResource): Promise<{
    complete: boolean;
    deleted: number;
}>;
export declare function syncStorageUsage(resource: StorageResource): Promise<{
    usedBytes: string;
    partial: boolean;
}>;
