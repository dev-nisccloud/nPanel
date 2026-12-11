/**
 * Generic Redis cache helpers. When Redis is unavailable, callers fall back to
 * fetching fresh data (no behaviour change vs pre-cache).
 */
export declare function readCacheJson<T>(key: string): Promise<T | null>;
export declare function writeCacheJson<T>(key: string, value: T, ttlSec: number): Promise<void>;
export declare function invalidateCacheKey(key: string): Promise<void>;
