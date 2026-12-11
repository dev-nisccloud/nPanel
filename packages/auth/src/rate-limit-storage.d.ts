type RateLimitRule = {
    window: number;
    max: number;
};
/** Shared across Cloud Run instances via Upstash; falls back to process memory when Redis is not configured. */
export declare const authRateLimitStorage: {
    consume(key: string, rule: RateLimitRule): Promise<{
        allowed: boolean;
        retryAfter: number | null;
    }>;
};
export {};
