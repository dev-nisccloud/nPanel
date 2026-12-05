import { getAuthRedisClient } from "./redis";

type RateLimitRule = { window: number; max: number };
type RateLimitEntry = { key: string; count: number; lastRequest: number };

/** Longest custom rule window (sign-up: 1 hour). Better Auth does not pass a TTL to custom storage. */
const ENTRY_TTL_SEC = 3600;
const KEY_PREFIX = "npanel:auth-rl:";

const memory = new Map<string, { data: RateLimitEntry; expiresAt: number }>();

/**
 * One Redis round-trip. The count resets once `window` seconds have passed
 * since the last allowed request. Older JSON values are read once, then stored
 * as `count:timestamp`.
 */
const CONSUME_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
local windowMs = tonumber(ARGV[1]) * 1000
local max = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local ttl = tonumber(ARGV[4])
local count = 0
local lastRequest = 0
if raw then
  local c, l = string.match(raw, '^(%d+):(%d+)$')
  if c then
    count = tonumber(c)
    lastRequest = tonumber(l)
  else
    local ok, data = pcall(cjson.decode, raw)
    if ok and type(data) == 'table' then
      count = tonumber(data['count']) or 0
      lastRequest = tonumber(data['lastRequest']) or 0
    end
  end
end
local allowed = 0
local retryAfter = -1
if (not raw) or (now - lastRequest) >= windowMs then
  count = 1
  lastRequest = now
  allowed = 1
elseif count >= max then
  retryAfter = math.ceil((lastRequest + windowMs - now) / 1000)
  if retryAfter < 1 then retryAfter = 1 end
else
  count = count + 1
  lastRequest = now
  allowed = 1
end
if allowed == 1 then
  redis.call('SET', KEYS[1], count .. ':' .. lastRequest, 'EX', ttl)
end
return { allowed, retryAfter }
`;

function consumeMemory(
  key: string,
  rule: RateLimitRule,
): { allowed: boolean; retryAfter: number | null } {
  const now = Date.now();
  const existing = memory.get(key);
  const fresh = existing && now < existing.expiresAt ? existing.data : undefined;
  const windowMs = rule.window * 1000;
  if (!fresh || now - fresh.lastRequest >= windowMs) {
    memory.set(key, {
      data: { key, count: 1, lastRequest: now },
      expiresAt: now + ENTRY_TTL_SEC * 1000,
    });
    return { allowed: true, retryAfter: null };
  }
  if (fresh.count >= rule.max) {
    const retryAfter = Math.ceil((fresh.lastRequest + windowMs - now) / 1000);
    return { allowed: false, retryAfter: retryAfter < 1 ? 1 : retryAfter };
  }
  memory.set(key, {
    data: { key, count: fresh.count + 1, lastRequest: now },
    expiresAt: now + ENTRY_TTL_SEC * 1000,
  });
  return { allowed: true, retryAfter: null };
}

function parseConsumeResult(
  value: unknown,
): { allowed: boolean; retryAfter: number | null } | null {
  if (!Array.isArray(value) || value.length < 2) return null;
  const allowed = Number(value[0]);
  const retryAfter = Number(value[1]);
  if (allowed !== 0 && allowed !== 1) return null;
  if (!Number.isFinite(retryAfter)) return null;
  return {
    allowed: allowed === 1,
    retryAfter: allowed === 1 ? null : retryAfter,
  };
}

/** Shared across Cloud Run instances via Upstash; falls back to process memory when Redis is not configured. */
export const authRateLimitStorage = {
  async consume(
    key: string,
    rule: RateLimitRule,
  ): Promise<{ allowed: boolean; retryAfter: number | null }> {
    const redis = getAuthRedisClient();
    if (redis) {
      try {
        const raw = await redis.eval<[string, string, string, string], unknown>(
          CONSUME_SCRIPT,
          [KEY_PREFIX + key],
          [String(rule.window), String(rule.max), String(Date.now()), String(ENTRY_TTL_SEC)],
        );
        const parsed = parseConsumeResult(raw);
        if (parsed) return parsed;
        console.error("[auth][rate-limit] Redis consume returned an unexpected result");
      } catch (error) {
        console.error("[auth][rate-limit] Redis consume failed:", error);
      }
    }
    return consumeMemory(key, rule);
  },
};
