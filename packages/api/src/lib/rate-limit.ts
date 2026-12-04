import { TRPCError } from "@trpc/server";
import { getRedisClient } from "./redis";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
};

/**
 * Fixed-window rate limiter. Returns allowed=true when Redis is unavailable
 * so traffic is never blocked due to cache outage.
 */
export async function checkRateLimit(params: {
  key: string;
  limit: number;
  windowSec: number;
  /** When Redis is down, deny instead of allowing (use on paid LLM / abuse-sensitive routes). */
  failClosed?: boolean;
}): Promise<RateLimitResult> {
  const redis = getRedisClient();
  if (!redis) {
    if (params.failClosed) {
      return { allowed: false, remaining: 0 };
    }
    return { allowed: true, remaining: params.limit };
  }

  const limit = Math.max(1, Math.floor(params.limit));
  const windowSec = Math.max(1, Math.floor(params.windowSec));
  const bucket = Math.floor(Date.now() / (windowSec * 1000));
  const key = `npanel:rl:${params.key}:${bucket}`;

  try {
    const used = Number(await redis.incr(key));
    if (used === 1) {
      await redis.expire(key, windowSec + 1);
    }
    const remaining = Math.max(0, limit - used);
    return { allowed: used <= limit, remaining };
  } catch (error) {
    console.error("[rate-limit] check failed:", error);
    if (params.failClosed) {
      return { allowed: false, remaining: 0 };
    }
    return { allowed: true, remaining: limit };
  }
}

export type ProcedureRateLimit = {
  authenticated: number;
  apiKey: number;
  anonymous: number;
  windowSec: number;
  /**
   * Optional second cap over one hour. The per-minute limit stops bursts; this one stops a slow,
   * steady scraper that stays under the per-minute limit all day.
   */
  hourly?: { authenticated: number; apiKey: number; anonymous: number };
};

/**
 * Public lookup and pricing endpoints. These cost money (registrar and WHOIS calls) or reveal
 * pricing, so they get a per-hour cap as well. Limits are per caller and per endpoint.
 * Each limit is roughly ten times what a person searching for a domain would use.
 */
const SCRAPE_SENSITIVE_LIMITS: Record<string, ProcedureRateLimit> = {
  "registrar.domains.checkAvailability": {
    authenticated: 120, apiKey: 240, anonymous: 60, windowSec: 60,
    hourly: { authenticated: 1500, apiKey: 6000, anonymous: 500 },
  },
  "kenic.domainCheck.check": {
    authenticated: 60, apiKey: 120, anonymous: 30, windowSec: 60,
    hourly: { authenticated: 600, apiKey: 2400, anonymous: 300 },
  },
  "kenic.domainCheck.warm": {
    authenticated: 10, apiKey: 20, anonymous: 10, windowSec: 60,
    hourly: { authenticated: 60, apiKey: 240, anonymous: 60 },
  },
  "domainTransfer.checkTransfer": {
    authenticated: 20, apiKey: 40, anonymous: 10, windowSec: 60,
    hourly: { authenticated: 150, apiKey: 600, anonymous: 60 },
  },
  "whois.lookup": {
    authenticated: 30, apiKey: 60, anonymous: 15, windowSec: 60,
    hourly: { authenticated: 300, apiKey: 1200, anonymous: 120 },
  },
  "whois.bulkLookup": {
    authenticated: 10, apiKey: 20, anonymous: 5, windowSec: 60,
    hourly: { authenticated: 60, apiKey: 240, anonymous: 30 },
  },
  "publicPricing.getExchangeRatesPublic": {
    authenticated: 60, apiKey: 120, anonymous: 30, windowSec: 60,
    hourly: { authenticated: 600, apiKey: 2400, anonymous: 300 },
  },
  "publicPricing.convertPricesPublic": {
    authenticated: 60, apiKey: 120, anonymous: 30, windowSec: 60,
    hourly: { authenticated: 600, apiKey: 2400, anonymous: 300 },
  },
  "publicPricing.getMarginMap": {
    authenticated: 20, apiKey: 40, anonymous: 10, windowSec: 60,
    hourly: { authenticated: 120, apiKey: 480, anonymous: 60 },
  },
  "publicPricing.getDefaultMarginConfig": {
    authenticated: 20, apiKey: 40, anonymous: 10, windowSec: 60,
    hourly: { authenticated: 120, apiKey: 480, anonymous: 60 },
  },
};

/** Per-path limits: heavy billing/subscription routes get tighter caps. */
/** One key for 07… and +254… so a bot cannot switch format to get more prompts. */
export function stkPhoneRateKey(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length >= 12) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length < 9) return null;
  return `stk-phone:${digits}`;
}

/** Five M-Pesa prompts per phone in ten minutes, across IP addresses. */
export async function assertStkPhoneAllowed(phone: string): Promise<void> {
  const key = stkPhoneRateKey(phone);
  if (!key) return;
  const result = await checkRateLimit({ key, limit: 5, windowSec: 600 });
  if (!result.allowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many payment attempts for this phone. Wait 10 minutes and try again.",
    });
  }
}

export function resolveProcedureRateLimit(path: string): ProcedureRateLimit {
  const sensitive = SCRAPE_SENSITIVE_LIMITS[path];
  if (sensitive) return sensitive;
  if (path === "storefront.auth.checkoutIdentity") {
    return { authenticated: 30, apiKey: 30, anonymous: 20, windowSec: 60 };
  }
  if (path === "storefront.auth.issueCheckoutToken") {
    return { authenticated: 10, apiKey: 10, anonymous: 5, windowSec: 60 };
  }
  if (path === "storefront.auth.completeProfile") {
    return { authenticated: 8, apiKey: 8, anonymous: 3, windowSec: 60 };
  }
  if (path === "storefront.auth.createOrganization") {
    return { authenticated: 5, apiKey: 5, anonymous: 2, windowSec: 60 };
  }
  if (path === "storefront.auth.sendEmailCode") {
    return { authenticated: 5, apiKey: 5, anonymous: 5, windowSec: 3600 };
  }
  if (path === "storefront.auth.verifyEmailCode") {
    return { authenticated: 15, apiKey: 15, anonymous: 15, windowSec: 600 };
  }
  if (path === "storefront.auth.register") {
    return { authenticated: 5, apiKey: 5, anonymous: 5, windowSec: 3600 };
  }
  if (path === "storefront.leads.submit") {
    return { authenticated: 10, apiKey: 10, anonymous: 5, windowSec: 3600 };
  }
  // Starting a payment sends a real prompt or opens a card checkout.
  // Six tries in ten minutes covers a missed prompt. The hourly cap stops a bot.
  if (
    path === "storefront.payment.initiateStkPush" ||
    path === "storefront.payment.initiatePaystackCheckout" ||
    path === "storefront.payment.initiateJengaCheckout" ||
    path === "paymentGateway.mpesa.initiateStkPush" ||
    path === "paymentGateway.jenga.initiateCardPayment"
  ) {
    return {
      authenticated: 6,
      apiKey: 6,
      anonymous: 6,
      windowSec: 600,
      hourly: { authenticated: 20, apiKey: 20, anonymous: 15 },
    };
  }
  if (path === "salesServiceOrders.getByToken") {
    return { authenticated: 60, apiKey: 20, anonymous: 20, windowSec: 60 };
  }
  if (path === "salesServiceOrders.updateByToken") {
    return { authenticated: 10, apiKey: 5, anonymous: 5, windowSec: 3600 };
  }
  if (path === "salesServiceOrders.uploadSignature") {
    return { authenticated: 30, apiKey: 10, anonymous: 20, windowSec: 3600 };
  }

  // Presigned uploads  keep below the default so spam cannot mint endless URLs.
  if (path === "objectStorage.createUploadUrl") {
    return { authenticated: 40, apiKey: 40, anonymous: 5, windowSec: 60 };
  }
  if (path === "niscStorage.createUploadUrl" || path === "niscStorage.completeUpload") {
    return { authenticated: 40, apiKey: 20, anonymous: 5, windowSec: 60 };
  }
  if (path === "niscStorage.revealCredentials" || path === "niscStorage.rotateCredentials") {
    return { authenticated: 5, apiKey: 2, anonymous: 1, windowSec: 3600 };
  }
  if (path === "niscStorage.extractZip" || path === "niscStorage.downloadZip") {
    return { authenticated: 10, apiKey: 5, anonymous: 1, windowSec: 3600 };
  }

  // Landing guest support  tight anonymous caps to limit abuse.
  if (path === "support.guest.startSession") {
    return { authenticated: 10, apiKey: 10, anonymous: 5, windowSec: 3600 };
  }
  if (path === "support.guest.create") {
    return { authenticated: 10, apiKey: 10, anonymous: 3, windowSec: 3600 };
  }
  if (path === "support.guest.createMessage") {
    return { authenticated: 60, apiKey: 60, anonymous: 30, windowSec: 3600 };
  }
  if (path === "zeepoAiSupport.guest.getOrCreate") {
    return { authenticated: 20, apiKey: 20, anonymous: 10, windowSec: 3600 };
  }
	if (path === "zeepoAiSupport.guest.getSession") {
    return { authenticated: 60, apiKey: 60, anonymous: 40, windowSec: 60 };
  }
  if (path === "zeepoAiSupport.guest.openTicket") {
    return { authenticated: 8, apiKey: 8, anonymous: 5, windowSec: 3600 };
  }
  if (path === "zeepoAiSupport.openTicket" || path === "zeepoAi.sessions.openSupportTicket") {
    return { authenticated: 8, apiKey: 8, anonymous: 3, windowSec: 3600 };
  }
  if (
    path === "support.guest.getList" ||
    path === "support.guest.getMessages" ||
    path === "support.guest.getSession" ||
    path === "support.guest.markAllRead" ||
    path === "support.guest.claimToAccount"
  ) {
    return { authenticated: 60, apiKey: 60, anonymous: 40, windowSec: 60 };
  }

  const heavyPrefixes = [
    "clientSubscriptions.",
    "invoicing.",
    "orders.",
    "teams.",
    "hivelocity",
  ];
  const isHeavy = heavyPrefixes.some((p) => path.includes(p));

  if (isHeavy) {
    return { authenticated: 60, apiKey: 120, anonymous: 20, windowSec: 60 };
  }
  return { authenticated: 120, apiKey: 240, anonymous: 40, windowSec: 60 };
}
