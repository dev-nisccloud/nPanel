export type StorageErrorCode = "NOT_CONFIGURED" | "DENIED" | "NOT_FOUND" | "CONFLICT" | "LIMIT" | "FAILED";
export declare class StorageOperationError extends Error {
    readonly code: StorageErrorCode;
    constructor(message: string, code?: StorageErrorCode);
}
/** Drop anything that could be a credential before it is stored or logged. */
export declare function sanitizeStorageError(error: unknown): string;
