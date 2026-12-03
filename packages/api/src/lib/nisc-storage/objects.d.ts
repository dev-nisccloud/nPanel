import { type StorageAccess, type StorageActor } from "./access";
export declare function listStorageFolder(access: StorageAccess, actor: StorageActor, folderInput: string, maxKeys: number, token?: string): Promise<{
    folders: {
        prefix: string;
    }[];
    files: {
        key: string;
        size: number;
        lastModified: string | null;
    }[];
    nextToken: string | null;
    prefix: string;
    canPut: boolean;
}>;
export declare function createStorageFolder(access: StorageAccess, actor: StorageActor, folderInput: string): Promise<{
    prefix: string;
}>;
export declare function createStorageUpload(access: StorageAccess, actor: StorageActor, folderInput: string, fileName: string, contentTypeInput: string, fileSize: number): Promise<{
    key: string;
    uploadUrl: string;
    expiresInSeconds: number;
}>;
/** Stores bytes for a reservation created by createStorageUpload. */
export declare function writeReservedUpload(access: StorageAccess, actor: StorageActor, keyInput: string, body: ReadableStream<Uint8Array>, contentTypeInput: string, contentLength: number): Promise<{
    key: string;
}>;
export declare function completeStorageUpload(access: StorageAccess, actor: StorageActor, keyInput: string): Promise<{
    key: string;
    size: number;
}>;
/** Drops an upload that never finished, including a file that already reached the bucket. */
export declare function cancelStorageUpload(access: StorageAccess, actor: StorageActor, keyInput: string): Promise<{
    key: string;
}>;
export declare function createStorageDownload(access: StorageAccess, actor: StorageActor, keyInput: string): Promise<{
    key: string;
    downloadUrl: string;
    size: number;
    expiresInSeconds: number;
}>;
export declare function deleteStorageFile(access: StorageAccess, actor: StorageActor, keyInput: string): Promise<{
    key: string;
}>;
export declare function deleteStoragePrefix(access: StorageAccess, actor: StorageActor, folderInput: string): Promise<{
    prefix: string;
    deleted: number;
    complete: boolean;
}>;
export declare function moveStorageFile(access: StorageAccess, actor: StorageActor, sourceInput: string, destinationFolder: string, destinationName: string): Promise<{
    key: string;
}>;
export declare function readStorageObject(access: StorageAccess, actor: StorageActor, keyInput: string, range?: string | null): Promise<{
    stream: ReadableStream<Uint8Array>;
    contentType: string;
    contentLength: number | null;
    contentRange: string | null;
    name: string;
}>;
/** Renames a folder and everything inside it. Large folders continue with the returned token. */
export declare function renameStoragePrefix(access: StorageAccess, actor: StorageActor, folderInput: string, newName: string, continueToken?: string): Promise<{
    prefix: string;
    complete: boolean;
    continueToken: null;
} | {
    prefix: string;
    complete: boolean;
    continueToken: string;
}>;
export declare function extractStorageZip(access: StorageAccess, actor: StorageActor, zipKeyInput: string, destinationInput: string): Promise<{
    extracted: number;
}>;
export declare function downloadStorageZip(access: StorageAccess, actor: StorageActor, keyInputs: string[]): Promise<{
    downloadUrl: string;
    size: number;
    expiresInSeconds: number;
}>;
