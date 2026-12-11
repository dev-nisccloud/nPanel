/** Server-generated zip downloads. Customers cannot choose this prefix. */
export declare const INTERNAL_OBJECT_PREFIX = "_nisc-packs";
export declare function sanitizeFileSegment(name: string): string | null;
/**
 * Folder prefix. Empty string is the bucket root.
 * Rejects traversal, empty segments, and the internal pack prefix.
 */
export declare function normalizeStoragePrefix(input: string): string | null;
/** A file key. The root itself is not a file. */
export declare function normalizeObjectKey(input: string): string | null;
export declare function joinStorageKey(prefix: string, fileName: string): string | null;
/** A bucket name chosen by staff. Null when it breaks S3 naming rules. */
export declare function parseBucketName(input: string): string | null;
export declare function bucketNameFromSlug(slug: string | null | undefined): {
    bucketName: string;
    source: "TEAM_SLUG" | "GENERATED";
};
export declare function generatedBucketName(): string;
export declare function parseByteCount(value: string): bigint | null;
export declare function isUnderPrefix(prefix: string, objectKey: string): boolean;
