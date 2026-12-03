type RateLimitEntry = {
    key: string;
    count: number;
    lastRequest: number;
};
/** Shared across Cloud Run instances via Upstash; falls back to process memory when Redis is not configured. */
export declare const authRateLimitStorage: {
    get(key: string): Promise<RateLimitEntry | null>;
    set(key: string, value: RateLimitEntry): Promise<void>;
};
export {};
