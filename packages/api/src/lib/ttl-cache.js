/** Process-local cache with a fixed lifetime. Used for expensive reads that can be a few minutes old. */
export class TtlCache {
    ttlMs;
    entries = new Map();
    constructor(ttlMs) {
        this.ttlMs = ttlMs;
    }
    get(key, now = Date.now()) {
        const hit = this.entries.get(key);
        if (!hit)
            return undefined;
        if (hit.expiresAt <= now) {
            this.entries.delete(key);
            return undefined;
        }
        return hit.value;
    }
    set(key, value, now = Date.now()) {
        this.entries.set(key, { value, expiresAt: now + this.ttlMs });
    }
}
