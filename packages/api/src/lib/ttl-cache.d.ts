/** Process-local cache with a fixed lifetime. Used for expensive reads that can be a few minutes old. */
export declare class TtlCache<T> {
    private readonly ttlMs;
    private entries;
    constructor(ttlMs: number);
    get(key: string, now?: number): T | undefined;
    set(key: string, value: T, now?: number): void;
}
