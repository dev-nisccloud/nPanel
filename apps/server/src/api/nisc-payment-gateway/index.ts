/**
 * Nisc Payment Gateway - Public REST API (Hono)
 * 
 * SECURITY CRITICAL: External-facing API for merchants
 * Standalone service - can be deployed separately in future
 */

import * as crypto from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import { nanoid } from "nanoid";

import { db, eq, and, desc } from "@npanel/db";
import {
  niscPaymentGatewayTransaction,
  niscPaymentGatewayMerchantCredentials,
  niscPaymentGatewayApiKey,
  niscPaymentGatewayMerchant,
  niscPaymentGatewayRequestLog,
} from "@npanel/db/schema/nisc-payment-gateway";
import {
  validateApiKeyFormat,
  verifyApiKey,
} from "@npanel/api/lib/nisc-payment-gateway-api-key";
import {
  decryptCredentials,
  type MpesaCredentials,
} from "@npanel/api/lib/nisc-payment-gateway-encryption";
import { incrementAccessLog } from "@npanel/api/lib/nisc-payment-gateway-access-log";
import { handleNiscGatewayMpesaWebhook } from "./webhooks/mpesa";
import { initiateGatewayMpesaStkPush, getGatewayMpesaAccessToken } from "@npanel/api/lib/nisc-payment-gateway-mpesa";

// =============================================================================
// TYPES
// =============================================================================

type GatewayContext = {
  merchantId: string;
  merchantName: string;
  apiKeyId: string;
  keyName: string;
  permissions: string[];
  environment: string;
  ipAddress: string;
  userAgent: string;
};

// =============================================================================
// SCHEMAS
// =============================================================================

const createPaymentSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default("KES"),
  phoneNumber: z.string().transform((val) => formatPhoneNumber(val)).pipe(z.string().regex(/^254\d{9}$/)),
  description: z.string().optional(),
  referenceId: z.string().optional(),
  metadata: z.any().optional(),
});

// =============================================================================
// HELPERS
// =============================================================================

function getClientIp(c: any): string {
  const forwarded = c.req.header("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = c.req.header("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");
  
  // Handle different formats:
  // 0712345678 -> 254712345678
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    cleaned = "254" + cleaned.substring(1);
  }
  // 712345678 -> 254712345678
  else if (cleaned.length === 9 && !cleaned.startsWith("254")) {
    cleaned = "254" + cleaned;
  }
  // +254712345678 or 254712345678 -> 254712345678
  else if (cleaned.startsWith("254") && cleaned.length === 12) {
    // Already in correct format
  }
  
  return cleaned;
}

// =============================================================================
// MIDDLEWARE
// =============================================================================

async function authMiddleware(c: any, next: () => Promise<void>) {
  const startTime = Date.now();
  const requestId = nanoid();
  
  try {
    // Extract API key
    const authHeader = c.req.header("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json({
        error: {
          code: "MISSING_API_KEY",
          message: "API key required. Use: Authorization: Bearer npg_...",
        },
      }, 401);
    }

    const apiKey = authHeader.substring(7);

    // Validate format
    if (!validateApiKeyFormat(apiKey)) {
      return c.json({
        error: {
          code: "INVALID_API_KEY_FORMAT",
          message: "Invalid API key format",
        },
      }, 401);
    }

    // Find matching key
    const apiKeyRecords = await db
      .select()
      .from(niscPaymentGatewayApiKey)
      .where(eq(niscPaymentGatewayApiKey.isActive, true));

    let matchedKey: (typeof apiKeyRecords)[0] | null = null;
    for (const record of apiKeyRecords) {
      if (await verifyApiKey(apiKey, record.keyHash)) {
        matchedKey = record;
        break;
      }
    }

    if (!matchedKey) {
      return c.json({
        error: {
          code: "INVALID_API_KEY",
          message: "API key is invalid or has been revoked",
        },
      }, 401);
    }

    // Check expiration
    if (matchedKey.expiresAt && matchedKey.expiresAt < new Date()) {
      return c.json({
        error: { code: "API_KEY_EXPIRED", message: "API key has expired" },
      }, 401);
    }

    // Get merchant
    const merchant = await db
      .select()
      .from(niscPaymentGatewayMerchant)
      .where(eq(niscPaymentGatewayMerchant.id, matchedKey.merchantId))
      .limit(1);

    if (!merchant[0] || merchant[0].status !== "ACTIVE") {
      return c.json({
        error: { code: "MERCHANT_NOT_ACTIVE", message: "Merchant account is not active" },
      }, 403);
    }

    // Attach context
    const gatewayContext: GatewayContext = {
      merchantId: merchant[0].id,
      merchantName: merchant[0].merchantName,
      apiKeyId: matchedKey.id,
      keyName: matchedKey.name,
      permissions: (matchedKey.permissions as string[]) || [],
      environment: matchedKey.environment,
      ipAddress: getClientIp(c),
      userAgent: c.req.header("user-agent") || "unknown",
    };

    c.set("gateway", gatewayContext);

    // Update last used
    db.update(niscPaymentGatewayApiKey)
      .set({ lastUsedAt: new Date() })
      .where(eq(niscPaymentGatewayApiKey.id, matchedKey.id))
      .then(() => {})
      .catch(() => {});

    // Continue
    await next();

    // Log request
    const statusCode = c.res.status;
    const durationMs = Date.now() - startTime;
    const timestamp = new Date();

    await db.insert(niscPaymentGatewayRequestLog).values({
      id: requestId,
      merchantId: gatewayContext.merchantId,
      apiKeyId: gatewayContext.apiKeyId,
      endpoint: c.req.path,
      method: c.req.method,
      path: c.req.path,
      requestHeaders: {},
      requestBody: {},
      ipAddress: gatewayContext.ipAddress,
      userAgent: gatewayContext.userAgent,
      statusCode,
      success: statusCode >= 200 && statusCode < 400,
      responseBody: {},
      timestamp,
      durationMs,
      year: timestamp.getUTCFullYear(),
      month: timestamp.getUTCMonth() + 1,
      day: timestamp.getUTCDate(),
      hour: timestamp.getUTCHours(),
      rateLimitHit: false,
    }).then(() => {}).catch(() => {});

    // Increment access log
    await incrementAccessLog(db, {
      merchantId: gatewayContext.merchantId,
      apiKeyId: gatewayContext.apiKeyId,
      endpoint: c.req.path,
      method: c.req.method,
      statusCode,
      success: statusCode >= 200 && statusCode < 400,
      rateLimitHit: false,
    }).then(() => {}).catch(() => {});

  } catch (error) {
    return c.json({
      error: { code: "INTERNAL_ERROR", message: "Internal server error" },
    }, 500);
  }
}

// =============================================================================
// ROUTES
// =============================================================================

export function createNiscPaymentGatewayRoutes() {
  const app = new Hono<{ Variables: { gateway: GatewayContext } }>();

  // Health check (no auth)
  app.get("/health", (c) => {
    return c.json({
      status: "ok",
      service: "nisc-payment-gateway",
      version: "1.0.0",
    });
  });

  // WEBHOOKS (no auth - M-Pesa sends callbacks)
  // ISOLATED FROM NPANEL'S /api/webhooks/mpesa
  app.post("/webhooks/mpesa/:merchantId", handleNiscGatewayMpesaWebhook);

  // All other routes require auth
  app.use("/v1/*", authMiddleware);

  /**
   * Connection / diagnostics test for WordPress plugin & merchants.
   * Confirms: API auth + merchant M-Pesa credentials + Safaricom OAuth token.
   * Does not initiate an STK push.
   */
  app.get("/v1/connection", async (c) => {
    const gateway = c.get("gateway");
    const startedAt = Date.now();

    type CheckStatus = "pass" | "fail" | "skip";
    const checks: Array<{
      id: string;
      label: string;
      status: CheckStatus;
      message: string;
    }> = [];

    checks.push({
      id: "gateway",
      label: "Nisc gateway reachable",
      status: "pass",
      message: "Authenticated against Nisc Payment Gateway",
    });

    checks.push({
      id: "apiKey",
      label: "API key",
      status: "pass",
      message: `${gateway.keyName} · ${gateway.environment}`,
    });

    const isProduction =
      gateway.environment === "PRODUCTION" || gateway.environment === "live";
    const credentialEnvironment = isProduction ? "PRODUCTION" : "SANDBOX";

    const credentials = await db
      .select()
      .from(niscPaymentGatewayMerchantCredentials)
      .where(
        and(
          eq(niscPaymentGatewayMerchantCredentials.merchantId, gateway.merchantId),
          eq(niscPaymentGatewayMerchantCredentials.provider, "MPESA"),
          eq(niscPaymentGatewayMerchantCredentials.isActive, true)
        )
      );

    const matchedCredentials = credentials.filter(
      (row) => row.environment === credentialEnvironment
    );

    if (matchedCredentials.length === 0) {
      checks.push({
        id: "credentials",
        label: "M-Pesa credentials",
        status: "fail",
        message: `No active M-Pesa credentials for ${credentialEnvironment}`,
      });
      checks.push({
        id: "mpesaToken",
        label: "M-Pesa OAuth token",
        status: "skip",
        message: "Skipped  credentials missing",
      });

      return c.json(
        {
          ok: false,
          checkedAt: new Date().toISOString(),
          durationMs: Date.now() - startedAt,
          merchantId: gateway.merchantId,
          merchantName: gateway.merchantName,
          environment: gateway.environment,
          credentialEnvironment,
          checks,
          summary: "API key works, but M-Pesa credentials are not configured.",
        },
        200
      );
    }

    checks.push({
      id: "credentials",
      label: "M-Pesa credentials",
      status: "pass",
      message: `Active ${credentialEnvironment} credentials found`,
    });

    const credential = matchedCredentials[0];
    if (!credential) {
      checks.push({
        id: "credentials",
        label: "M-Pesa credentials",
        status: "fail",
        message: `No active M-Pesa credentials for ${credentialEnvironment}`,
      });
      return c.json(
        {
          ok: false,
          checkedAt: new Date().toISOString(),
          durationMs: Date.now() - startedAt,
          merchantId: gateway.merchantId,
          merchantName: gateway.merchantName,
          environment: gateway.environment,
          credentialEnvironment,
          checks,
          summary: "API key works, but M-Pesa credentials are not configured.",
        },
        200
      );
    }

    try {
      const mpesaCredentials = decryptCredentials<MpesaCredentials>(
        credential.credentialsEncrypted,
        credential.encryptionVersion
      );

      const token = await getGatewayMpesaAccessToken(
        mpesaCredentials,
        credentialEnvironment
      );

      checks.push({
        id: "mpesaToken",
        label: "M-Pesa OAuth token",
        status: "pass",
        message: token.expiresIn
          ? `Token issued successfully (expires in ${token.expiresIn}s)`
          : "Token issued successfully",
      });

      return c.json({
        ok: true,
        checkedAt: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        merchantId: gateway.merchantId,
        merchantName: gateway.merchantName,
        environment: gateway.environment,
        credentialEnvironment,
        checks,
        summary: "Connection healthy  gateway reachable and M-Pesa token OK.",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "M-Pesa token request failed";

      checks.push({
        id: "mpesaToken",
        label: "M-Pesa OAuth token",
        status: "fail",
        message,
      });

      return c.json(
        {
          ok: false,
          checkedAt: new Date().toISOString(),
          durationMs: Date.now() - startedAt,
          merchantId: gateway.merchantId,
          merchantName: gateway.merchantName,
          environment: gateway.environment,
          credentialEnvironment,
          checks,
          summary: "Could not obtain an M-Pesa OAuth token. Check consumer key/secret.",
        },
        200
      );
    }
  });

  // CREATE PAYMENT
  app.post("/v1/payments", async (c) => {
    try {
      const gateway = c.get("gateway");
      const body = await c.req.json();
      const input = createPaymentSchema.parse(body);

      // Get credentials
      // Map API key environment to credential environment
      // Handle both old ("live"/"test") and new ("PRODUCTION"/"SANDBOX") values
      const isProduction = gateway.environment === "PRODUCTION" || gateway.environment === "live";
      const credentialEnvironment = isProduction ? "PRODUCTION" : "SANDBOX";

      const credentials = await db
        .select()
        .from(niscPaymentGatewayMerchantCredentials)
        .where(
          and(
            eq(niscPaymentGatewayMerchantCredentials.merchantId, gateway.merchantId),
            eq(niscPaymentGatewayMerchantCredentials.provider, "MPESA"),
            eq(niscPaymentGatewayMerchantCredentials.isActive, true)
          )
        );

      // Filter by environment
      const matchedCredentials = credentials.filter(c => 
        c.environment === credentialEnvironment
      );

      if (matchedCredentials.length === 0) {
        return c.json({
          error: {
            code: "CREDENTIALS_NOT_CONFIGURED",
            message: `Payment provider credentials not configured for ${credentialEnvironment} environment`,
            debug: {
              apiKeyEnvironment: gateway.environment,
              requiredEnvironment: credentialEnvironment,
              availableCredentials: credentials.map(c => c.environment)
            }
          },
        }, 400);
      }

      const credentialRecord = matchedCredentials[0];
      if (!credentialRecord) {
        return c.json({
          error: {
            code: "CREDENTIALS_NOT_CONFIGURED",
            message: `Payment provider credentials not configured for ${credentialEnvironment} environment`,
          },
        }, 400);
      }
      const providerEnvironment =
        credentialRecord.environment === "SANDBOX" || credentialRecord.environment === "PRODUCTION"
          ? credentialRecord.environment
          : null;
      if (!providerEnvironment) {
        return c.json({
          error: {
            code: "CREDENTIALS_NOT_CONFIGURED",
            message: "M-Pesa credentials must be SANDBOX or PRODUCTION",
          },
        }, 400);
      }

      // Decrypt credentials
      const mpesaCredentials = decryptCredentials<MpesaCredentials>(
        credentialRecord.credentialsEncrypted,
        credentialRecord.encryptionVersion
      );

      // Initiate M-Pesa STK push (uses dynamic URLs based on environment)
      const accountRef = input.referenceId || `NISCPAY-${Date.now().toString().slice(-8)}`;
      const stkResponse = await initiateGatewayMpesaStkPush(
        mpesaCredentials,
        providerEnvironment,
        gateway.merchantId,
        {
          amount: input.amount,
          phoneNumber: input.phoneNumber,
          accountReference: accountRef,
          transactionDesc: input.description || "Payment",
        }
      );

      const checkoutRequestId = stkResponse.CheckoutRequestID;
      if (stkResponse.ResponseCode !== "0" || !checkoutRequestId) {
        return c.json({
          error: {
            code: "MPESA_ERROR",
            message: stkResponse.ResponseDescription || "M-Pesa request failed",
          },
        }, 400);
      }

      // Create gateway transaction (DO NOT use paymentTransaction table - that's for nPanel's internal transactions)
      const now = new Date();
      const gatewayTransactionId = `gtx_${nanoid()}`;
      const transaction = await db.insert(niscPaymentGatewayTransaction).values({
        id: gatewayTransactionId,
        merchantId: gateway.merchantId,
        apiKeyId: gateway.apiKeyId,
        paymentTransactionId: checkoutRequestId, // CRITICAL: Must match M-Pesa CheckoutRequestID for webhook lookup
        merchantRequestId: stkResponse.MerchantRequestID,
        amount: input.amount,
        currency: input.currency,
        phoneNumber: input.phoneNumber,
        accountReference: accountRef,
        transactionDescription: input.description || "Payment",
        mpesaResponseCode: stkResponse.ResponseCode,
        mpesaResponseDescription: stkResponse.ResponseDescription,
        mpesaCustomerMessage: stkResponse.CustomerMessage,
        clientReferenceId: input.referenceId || null,
        clientMetadata: input.metadata || null,
        provider: "MPESA",
        providerEnvironment,
        status: "PROCESSING", // Changed from PENDING to PROCESSING since STK was sent
        webhookDeliveryStatus: "PENDING",
        webhookDeliveryAttempts: 0,
        createdAt: now,
        updatedAt: now,
      }).returning();

      const created = transaction[0];
      if (!created) {
        throw new Error("Failed to record the payment");
      }

      return c.json({
        id: created.id,
        checkoutRequestId,
        status: created.status,
        provider: created.provider,
        referenceId: created.clientReferenceId,
        createdAt: created.createdAt,
      }, 201);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request body",
            details: error.issues,
          },
        }, 400);
      }
      throw error;
    }
  });

  // GET PAYMENT BY ID
  app.get("/v1/payments/:id", async (c) => {
    const gateway = c.get("gateway");
    const id = c.req.param("id");

    const transaction = await db
      .select()
      .from(niscPaymentGatewayTransaction)
      .where(
        and(
          eq(niscPaymentGatewayTransaction.id, id),
          eq(niscPaymentGatewayTransaction.merchantId, gateway.merchantId)
        )
      )
      .limit(1);

    if (!transaction[0]) {
      return c.json({
        error: { code: "PAYMENT_NOT_FOUND", message: "Payment not found" },
      }, 404);
    }

    return c.json({
      id: transaction[0].id,
      status: transaction[0].status,
      provider: transaction[0].provider,
      referenceId: transaction[0].clientReferenceId,
      metadata: transaction[0].clientMetadata,
      webhookStatus: transaction[0].webhookDeliveryStatus,
      createdAt: transaction[0].createdAt,
      updatedAt: transaction[0].updatedAt,
    });
  });

  // LIST PAYMENTS
  app.get("/v1/payments", async (c) => {
    const gateway = c.get("gateway");
    const status = c.req.query("status");
    const limit = parseInt(c.req.query("limit") || "50");
    const offset = parseInt(c.req.query("offset") || "0");

    const conditions = [eq(niscPaymentGatewayTransaction.merchantId, gateway.merchantId)];
    if (status) {
      conditions.push(eq(niscPaymentGatewayTransaction.status, status));
    }

    const transactions = await db
      .select({
        id: niscPaymentGatewayTransaction.id,
        status: niscPaymentGatewayTransaction.status,
        provider: niscPaymentGatewayTransaction.provider,
        referenceId: niscPaymentGatewayTransaction.clientReferenceId,
        createdAt: niscPaymentGatewayTransaction.createdAt,
      })
      .from(niscPaymentGatewayTransaction)
      .where(and(...conditions))
      .orderBy(desc(niscPaymentGatewayTransaction.createdAt))
      .limit(limit)
      .offset(offset);

    return c.json({
      payments: transactions,
      pagination: {
        limit,
        offset,
        hasMore: transactions.length === limit,
      },
    });
  });

  // ---------------------------------------------------------------------------
  // WEBHOOK SELF-REGISTRATION (WordPress plugin / merchant clients)
  // ---------------------------------------------------------------------------

  const registerWebhookSchema = z.object({
    url: z.string().url().refine(
      (url) => {
        try {
          const parsed = new URL(url);
          if (parsed.protocol === "https:") return true;
          // Allow http only for local development hosts
          if (parsed.protocol === "http:") {
            return (
              parsed.hostname === "localhost" ||
              parsed.hostname === "127.0.0.1" ||
              parsed.hostname.endsWith(".local")
            );
          }
          return false;
        } catch {
          return false;
        }
      },
      { message: "Webhook URL must be HTTPS (or http://localhost for development)" }
    ),
  });

  /** GET current webhook registration (secret never returned) */
  app.get("/v1/webhook", async (c) => {
    const gateway = c.get("gateway");

    const merchant = await db
      .select()
      .from(niscPaymentGatewayMerchant)
      .where(eq(niscPaymentGatewayMerchant.id, gateway.merchantId))
      .limit(1);

    if (!merchant[0]) {
      return c.json({
        error: { code: "MERCHANT_NOT_FOUND", message: "Merchant not found" },
      }, 404);
    }

    const settings = (merchant[0].settings || {}) as {
      webhookUrl?: string;
      webhookSecret?: string;
      webhookRegisteredAt?: string;
    };

    return c.json({
      registered: Boolean(settings.webhookUrl),
      url: settings.webhookUrl || null,
      registeredAt: settings.webhookRegisteredAt || null,
      merchantId: gateway.merchantId,
      merchantName: gateway.merchantName,
      environment: gateway.environment,
    });
  });

  /** PUT register / rotate webhook URL + secret */
  app.put("/v1/webhook", async (c) => {
    try {
      const gateway = c.get("gateway");
      const body = await c.req.json();
      const input = registerWebhookSchema.parse(body);

      const merchant = await db
        .select()
        .from(niscPaymentGatewayMerchant)
        .where(eq(niscPaymentGatewayMerchant.id, gateway.merchantId))
        .limit(1);

      if (!merchant[0]) {
        return c.json({
          error: { code: "MERCHANT_NOT_FOUND", message: "Merchant not found" },
        }, 404);
      }

      const existingSettings = (merchant[0].settings || {}) as Record<string, unknown>;
      const webhookSecret = `whsec_${crypto.randomBytes(32).toString("hex")}`;
      const registeredAt = new Date().toISOString();

      const nextSettings = {
        ...existingSettings,
        webhookUrl: input.url,
        webhookSecret,
        webhookRegisteredAt: registeredAt,
        webhookRegisteredByApiKeyId: gateway.apiKeyId,
      };

      await db
        .update(niscPaymentGatewayMerchant)
        .set({
          settings: nextSettings,
          updatedAt: new Date(),
        })
        .where(eq(niscPaymentGatewayMerchant.id, gateway.merchantId));

      return c.json({
        url: input.url,
        webhookSecret,
        registeredAt,
        merchantId: gateway.merchantId,
        merchantName: gateway.merchantName,
        environment: gateway.environment,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request body",
            details: error.issues,
          },
        }, 400);
      }
      throw error;
    }
  });

  /** DELETE clear webhook registration */
  app.delete("/v1/webhook", async (c) => {
    const gateway = c.get("gateway");

    const merchant = await db
      .select()
      .from(niscPaymentGatewayMerchant)
      .where(eq(niscPaymentGatewayMerchant.id, gateway.merchantId))
      .limit(1);

    if (!merchant[0]) {
      return c.json({
        error: { code: "MERCHANT_NOT_FOUND", message: "Merchant not found" },
      }, 404);
    }

    const existingSettings = (merchant[0].settings || {}) as Record<string, unknown>;
    const {
      webhookUrl: _url,
      webhookSecret: _secret,
      webhookRegisteredAt: _at,
      webhookRegisteredByApiKeyId: _key,
      ...rest
    } = existingSettings;

    await db
      .update(niscPaymentGatewayMerchant)
      .set({
        settings: rest,
        updatedAt: new Date(),
      })
      .where(eq(niscPaymentGatewayMerchant.id, gateway.merchantId));

    return c.json({
      cleared: true,
      merchantId: gateway.merchantId,
    });
  });

  return app;
}
