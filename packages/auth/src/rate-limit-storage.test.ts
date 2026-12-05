import { describe, expect, test } from "bun:test";

process.env.UPSTASH_REDIS_REST_URL = "";
process.env.UPSTASH_REDIS_REST_TOKEN = "";

const { authRateLimitStorage } = await import("./rate-limit-storage");

describe("auth rate limit storage", () => {
  test("allows requests up to the max, then asks the caller to wait", async () => {
    const key = `test-${Date.now()}`;
    const rule = { window: 60, max: 2 };
    const first = await authRateLimitStorage.consume(key, rule);
    const second = await authRateLimitStorage.consume(key, rule);
    const third = await authRateLimitStorage.consume(key, rule);
    expect(first).toEqual({ allowed: true, retryAfter: null });
    expect(second).toEqual({ allowed: true, retryAfter: null });
    expect(third.allowed).toBe(false);
    expect(third.retryAfter).toBeGreaterThan(0);
    expect(third.retryAfter).toBeLessThanOrEqual(60);
  });
});
