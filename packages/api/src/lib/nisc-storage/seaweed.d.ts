export declare function isMissingObject(error: unknown): boolean;
export declare function isBucketAlreadyExists(error: unknown): boolean;
export declare function createStorageBucket(bucket: string, reuseExisting: boolean): Promise<void>;
export declare function headStorageBucket(bucket: string): Promise<boolean>;
/**
 * Browser uploads are cross-origin PUTs. Without this rule the preflight
 * fails and the file never starts, so the progress ring stays empty.
 * The signature still authorizes the upload. The browser does not send cookies.
 */
export declare function ensureBucketBrowserCors(bucket: string): Promise<void>;
export declare function allowBrowserUploadsOnBuckets(): Promise<number>;
export declare function putStorageEncryption(bucket: string): Promise<void>;
export declare function getStorageEncryption(bucket: string): Promise<string | null>;
export declare function putStorageQuota(bucket: string, bytes: bigint): Promise<void>;
export declare function getStorageQuota(bucket: string): Promise<{
    bytes: bigint;
    enabled: boolean;
} | null>;
export declare function ensureIamUser(userName: string): Promise<void>;
export declare function replaceAccessKey(userName: string): Promise<{
    accessKeyId: string;
    secret: string;
}>;
export declare function putIdentityPolicy(userName: string, bucket: string): Promise<void>;
export declare function deleteIdentity(userName: string): Promise<void>;
export declare function disableIdentity(userName: string): Promise<void>;
export declare function presignUpload(params: {
    bucket: string;
    key: string;
    contentType: string;
    contentLength: number;
}): Promise<string>;
export declare function presignDownload(params: {
    bucket: string;
    key: string;
    fileName: string;
}): Promise<string>;
export declare function headStoredObject(bucket: string, key: string): Promise<{
    size: number;
    lastModified: string | null;
} | null>;
export declare function listStoredObjects(params: {
    bucket: string;
    prefix: string;
    maxKeys: number;
    token?: string;
    delimiter?: string;
}): Promise<{
    folders: string[];
    files: {
        key: string;
        size: number;
        lastModified: string | null;
    }[];
    nextToken: string | null;
}>;
export declare function putFolderMarker(bucket: string, key: string): Promise<void>;
export declare function removeStoredObject(bucket: string, key: string): Promise<void>;
export declare function removeStoredObjects(bucket: string, keys: string[]): Promise<void>;
export declare function copyStoredObject(bucket: string, sourceKey: string, destinationKey: string): Promise<void>;
export declare function openStoredObject(params: {
    bucket: string;
    key: string;
    range?: string | null;
}): Promise<{
    stream: ReadableStream<Uint8Array>;
    contentType: string;
    contentLength: number | null;
    contentRange: string | null;
}>;
export declare function downloadStoredObject(bucket: string, key: string, filePath: string): Promise<void>;
/** Writes a reserved upload from the panel. The browser never talks to object storage. */
export declare function putStoredObjectBody(params: {
    bucket: string;
    key: string;
    body: ReadableStream<Uint8Array>;
    contentType: string;
    contentLength: number;
}): Promise<void>;
export declare function uploadStoredFile(params: {
    bucket: string;
    key: string;
    filePath: string;
    contentType: string;
}): Promise<number>;
export declare function listRawKeys(params: {
    bucket: string;
    prefix?: string;
    token?: string;
    maxKeys: number;
}): Promise<{
    objects: {
        key: string;
        size: number;
    }[];
    nextToken: string | null;
}>;
export declare function deleteStorageBucket(bucket: string): Promise<void>;
export declare function storageClusterId(): string | null;
export declare function commercialCapacityBytes(): bigint;
