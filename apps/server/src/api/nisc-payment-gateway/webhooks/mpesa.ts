/**
 * Nisc Payment Gateway - M-Pesa Webhook Handler
 * 
 * ISOLATED FROM MAIN NPANEL M-PESA WEBHOOKS
 * 
 * Callback URL: /api/nisc-gateway/webhooks/mpesa/:merchantId
 * This is SEPARATE from /api/webhooks/mpesa (nPanel's internal M-Pesa)
 */

import { Context } from "hono";
import { db, eq, and } from "@npanel/db";
import { randomUUID } from "node:crypto";
import {
  niscPaymentGatewayTransaction,
  niscPaymentGatewayMerchant,
  niscPaymentGatewayMerchantCredentials,
  niscPaymentGatewayApiKey,
  niscPaymentGatewayWebhookLog,
} from "@npanel/db/schema/nisc-payment-gateway";
import {
  validateMpesaCallback,
  getPaymentStatus,
  isPaymentSuccessful,
} from "@npanel/api/routers/payment-gateway/mpesa/callback";
import { claimWebhookEvent } from "@npanel/api/lib/webhook-idempotency";
import { decryptCredentials } from "@npanel/api/lib/nisc-payment-gateway-encryption";
import type { MpesaCredentials } from "@npanel/api/lib/nisc-payment-gateway-encryption";
import { queryGatewayMpesaStkPush } from "@npanel/api/lib/nisc-payment-gateway-mpesa";
import { isTerminalResultCode } from "@npanel/api/routers/payment-gateway/mpesa/error-codes";

/**
 * Nisc Gateway M-Pesa Webhook Handler
 * 
 * This handles callbacks for external merchants using the gateway
 */
export async function handleNiscGatewayMpesaWebhook(c: Context) {
  const req = c.req.raw;
  const merchantId = c.req.param("merchantId");
  if (!merchantId) {
    return c.json({
      ResultCode: 1,
      ResultDesc: "Invalid merchant",
    }, 400);
  }

  try {
    const clientIp =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown";

    // Verify merchant exists and is active
    const merchant = await db.query.niscPaymentGatewayMerchant.findFirst({
      where: eq(niscPaymentGatewayMerchant.id, merchantId),
    });

    if (!merchant || merchant.status !== "ACTIVE") {
      return c.json({
        ResultCode: 1,
        ResultDesc: "Invalid merchant",
      }, 400);
    }

    // Parse request body
    let body;
    let rawBodyText: string | null = null;
    try {
      rawBodyText = await req.text();

      if (!rawBodyText || rawBodyText.trim().length === 0) {
        return c.json({
          ResultCode: 0,
          ResultDesc: "Empty request received",
        });
      }

      body = JSON.parse(rawBodyText);
    } catch (parseError) {
      return c.json({
        ResultCode: 0,
        ResultDesc: "Request body parsing failed",
      });
    }

    // Validate M-Pesa callback structure
    let validatedCallback;
    try {
      validatedCallback = validateMpesaCallback(body);
    } catch (error) {
      return c.json({ error: "Invalid callback structure" }, 400);
    }

    const stkCallback = validatedCallback.Body.stkCallback;
    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const paymentStatus = getPaymentStatus(validatedCallback);
    const now = new Date();

    // Find gateway transaction by checkoutRequestId
    const transaction = await db.query.niscPaymentGatewayTransaction.findFirst({
      where: and(
        eq(niscPaymentGatewayTransaction.merchantId, merchantId),
        eq(niscPaymentGatewayTransaction.paymentTransactionId, checkoutRequestId)
      ),
    });

    if (!transaction) {
      return c.json({
        ResultCode: 0,
        ResultDesc: "Transaction not found",
      });
    }

    // Check if already processed
    if (transaction.status === "SUCCESS" && isPaymentSuccessful(validatedCallback)) {
      return c.json({
        ResultCode: 0,
        ResultDesc: "Already processed",
      });
    }

    // Daraja does not sign callbacks. Confirm the checkout with Safaricom
    // before any status is written. A missing credential or a failed query
    // leaves the payment unchanged so Safaricom can retry.
    const confirmed = await confirmGatewayCheckout(merchantId, transaction.apiKeyId, checkoutRequestId);
    if (!confirmed) {
      return c.json({
        ResultCode: 1,
        ResultDesc: "Callback could not be confirmed",
      });
    }
    if (!isTerminalResultCode(confirmed.resultCode)) {
      return c.json({
        ResultCode: 1,
        ResultDesc: "Payment is still processing",
      });
    }

    const idempotencyKey = `nisc_gateway:${merchantId}:${checkoutRequestId}:${confirmed.resultCode}`;
    const claimed = await claimWebhookEvent("nisc_gateway_mpesa", idempotencyKey);
    if (!claimed) {
      return c.json({
        ResultCode: 0,
        ResultDesc: "Duplicate callback",
      });
    }

    const confirmedCode = Number.parseInt(confirmed.resultCode, 10);
    if (confirmedCode === 0) {
      // SUCCESS
      await db
        .update(niscPaymentGatewayTransaction)
        .set({
          status: "SUCCESS",
          mpesaReceiptNumber: paymentStatus.metadata?.mpesaReceiptNumber || null,
          mpesaTransactionDate: paymentStatus.metadata?.transactionDate || null,
          webhookDeliveryStatus: "PENDING",
          updatedAt: now,
        })
        .where(eq(niscPaymentGatewayTransaction.id, transaction.id));

      // Queue webhook delivery to merchant
      await deliverWebhookToMerchant(
        transaction,
        merchant,
        {
          status: "SUCCESS",
          receiptNumber: paymentStatus.metadata?.mpesaReceiptNumber || null,
          amount: paymentStatus.metadata?.amount || null,
          transactionDate: paymentStatus.metadata?.transactionDate || null,
          phoneNumber: paymentStatus.metadata?.phoneNumber || null,
        },
        clientIp
      );
    } else {
      const transactionStatus = confirmedCode === 1032 ? "CANCELLED" : "FAILED";

      await db
        .update(niscPaymentGatewayTransaction)
        .set({
          status: transactionStatus,
          webhookDeliveryStatus: "PENDING",
          updatedAt: now,
        })
        .where(eq(niscPaymentGatewayTransaction.id, transaction.id));

      // Queue webhook delivery to merchant
      await deliverWebhookToMerchant(
        transaction,
        merchant,
        {
          status: transactionStatus,
          resultCode: confirmedCode,
          resultDesc: confirmed.resultDesc,
        },
        clientIp
      );
    }

    return c.json({
      ResultCode: 0,
      ResultDesc: "Callback processed successfully",
    });
  } catch (error) {
    return c.json({
      ResultCode: 0,
      ResultDesc: "Callback received",
    });
  }
}

async function confirmGatewayCheckout(
  merchantId: string,
  apiKeyId: string,
  checkoutRequestId: string,
): Promise<{ resultCode: string; resultDesc: string } | null> {
  const apiKey = await db.query.niscPaymentGatewayApiKey.findFirst({
    where: eq(niscPaymentGatewayApiKey.id, apiKeyId),
    columns: { environment: true },
  });
  const environment =
    apiKey?.environment === "live"
      ? "PRODUCTION"
      : apiKey?.environment === "test"
        ? "SANDBOX"
        : null;
  if (!environment) return null;

  const credentialRow = await db.query.niscPaymentGatewayMerchantCredentials.findFirst({
    where: and(
      eq(niscPaymentGatewayMerchantCredentials.merchantId, merchantId),
      eq(niscPaymentGatewayMerchantCredentials.provider, "MPESA"),
      eq(niscPaymentGatewayMerchantCredentials.environment, environment),
      eq(niscPaymentGatewayMerchantCredentials.isActive, true),
    ),
  });
  if (!credentialRow) return null;

  let credentials: MpesaCredentials;
  try {
    credentials = decryptCredentials<MpesaCredentials>(
      credentialRow.credentialsEncrypted,
      credentialRow.encryptionVersion,
    );
  } catch {
    return null;
  }

  try {
    return await queryGatewayMpesaStkPush(credentials, environment, checkoutRequestId);
  } catch {
    return null;
  }
}

/**
 * Deliver webhook to merchant's configured endpoint
 */
async function deliverWebhookToMerchant(
  transaction: any,
  merchant: any,
  payload: any,
  _clientIp: string
) {
  const settings = merchant.settings as any;
  const webhookUrl = settings?.webhookUrl;

  const webhookSecret = settings?.webhookSecret;
  if (!webhookUrl || typeof webhookSecret !== "string" || webhookSecret.trim() === "") {
    await db
      .update(niscPaymentGatewayTransaction)
      .set({ webhookDeliveryStatus: "NOT_CONFIGURED" })
      .where(eq(niscPaymentGatewayTransaction.id, transaction.id));
    return;
  }

  const webhookPayload = {
    event: "payment.completed",
    merchantId: merchant.id,
    transactionId: transaction.id,
    referenceId: transaction.clientReferenceId,
    metadata: transaction.clientMetadata,
    payment: payload,
    timestamp: new Date().toISOString(),
  };

  const sentAt = new Date();
  let success = false;
  let responseStatus: number | null = null;
  let responseBody: string | null = null;
  let errorMessage: string | null = null;

  try {
    // Sign webhook with merchant's webhook secret
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent": "Nisc-Payment-Gateway/1.0",
      "X-Nisc-Gateway-Event": "payment.completed",
      "X-Nisc-Gateway-Merchant": merchant.id,
    };

    const crypto = await import("node:crypto");
    headers["X-Nisc-Gateway-Signature"] = crypto
      .createHmac("sha256", webhookSecret.trim())
      .update(JSON.stringify(webhookPayload))
      .digest("hex");

    // Make HTTP request to merchant's webhook URL
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(webhookPayload),
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    responseStatus = response.status;
    responseBody = await response.text();
    success = response.ok;

    if (success) {
      await db
        .update(niscPaymentGatewayTransaction)
        .set({
          webhookDeliveryStatus: "DELIVERED",
          webhookDeliveredAt: new Date(),
          webhookDeliveryAttempts: transaction.webhookDeliveryAttempts + 1,
        })
        .where(eq(niscPaymentGatewayTransaction.id, transaction.id));
    } else {
      throw new Error(`HTTP ${responseStatus}: ${responseBody}`);
    }
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Unknown error";

    await db
      .update(niscPaymentGatewayTransaction)
      .set({
        webhookDeliveryStatus: "FAILED",
        webhookDeliveryAttempts: transaction.webhookDeliveryAttempts + 1,
        lastWebhookAttemptAt: new Date(),
      })
      .where(eq(niscPaymentGatewayTransaction.id, transaction.id));
  }

  // Log webhook delivery attempt
  await db.insert(niscPaymentGatewayWebhookLog).values({
    id: `whl_${randomUUID().replace(/-/g, "")}`,
    gatewayTransactionId: transaction.id,
    merchantId: merchant.id,
    webhookUrl,
    requestPayload: webhookPayload,
    requestHeaders: {},
    responseStatus,
    responseBody,
    responseHeaders: {},
    sentAt,
    respondedAt: responseStatus ? new Date() : null,
    durationMs: responseStatus ? Date.now() - sentAt.getTime() : null,
    success,
    errorMessage,
    attemptNumber: transaction.webhookDeliveryAttempts + 1,
    willRetry: !success && transaction.webhookDeliveryAttempts < 3, // Max 3 attempts
    nextRetryAt: !success ? new Date(Date.now() + 60000) : null, // Retry in 1 minute
  });
}
