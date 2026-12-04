import { and, db, eq, inArray } from "@npanel/db";
import { niscOrder, niscOrderItem, niscOrderProcessingLog } from "@npanel/db/schema/nisc-orders";
import { enqueueNiscOrderProcessing } from "./qstash/nisc-order-worker";
import { niscLog } from "./nisc-order-logger";
import {
	isRegistrarBalanceFailure,
	planRegistrarBalanceRetry,
	withBalanceRetryCount,
} from "./nisc-order-email-notices";

/**
 * Queue one delayed retry after the registrar account was empty.
 * Does nothing for other failures, and stops after two attempts.
 * The order stays failed until the delayed job runs, so a person can still retry it first.
 */
export async function scheduleRegistrarBalanceRetry(params: {
	niscOrderId: string;
	failureText: string;
}): Promise<{ scheduled: boolean; attempt?: number }> {
	const [row] = await db
		.select({ metadata: niscOrder.metadata })
		.from(niscOrder)
		.where(eq(niscOrder.id, params.niscOrderId))
		.limit(1);
	const plan = planRegistrarBalanceRetry(row?.metadata, params.failureText);
	if (!plan) return { scheduled: false };

	const nextMetadata = withBalanceRetryCount(row?.metadata, plan.attempt);
	await db
		.update(niscOrder)
		.set({ metadata: nextMetadata, updatedAt: new Date() })
		.where(eq(niscOrder.id, params.niscOrderId));

	try {
		await enqueueNiscOrderProcessing(params.niscOrderId, {
			delaySeconds: plan.delaySeconds,
			registrarBalanceRetry: true,
		});
	} catch (error) {
		await db
			.update(niscOrder)
			.set({ metadata: row?.metadata ?? null, updatedAt: new Date() })
			.where(eq(niscOrder.id, params.niscOrderId));
		await niscLog("registrar_balance_retry_schedule_failed", {
			niscOrderId: params.niscOrderId,
			attempt: plan.attempt,
			error: error instanceof Error ? error.message : String(error),
		});
		return { scheduled: false };
	}

	await niscLog("registrar_balance_retry_scheduled", {
		niscOrderId: params.niscOrderId,
		attempt: plan.attempt,
		delaySeconds: plan.delaySeconds,
	});
	return { scheduled: true, attempt: plan.attempt };
}

/**
 * Turn a still-failed empty-balance order back into a pending order so the worker can
 * provision it. Returns false when a person already retried it, or the reason changed.
 * Items that already provisioned are left as they are.
 */
export async function prepareRegistrarBalanceRetry(niscOrderId: string): Promise<boolean> {
	const order = await db.query.niscOrder.findFirst({
		where: eq(niscOrder.id, niscOrderId),
		with: { orderItems: { columns: { provisioningError: true } } },
	});
	if (!order) return false;
	if (order.status !== "FAILED" && order.status !== "PARTIAL") {
		await niscLog("registrar_balance_retry_skipped", {
			niscOrderId,
			status: order.status,
		});
		return false;
	}

	const failureText = [order.failureReason, ...order.orderItems.map((item) => item.provisioningError)]
		.filter((part): part is string => typeof part === "string" && part.trim().length > 0)
		.join("\n");
	if (!isRegistrarBalanceFailure(failureText)) {
		await niscLog("registrar_balance_retry_skipped", {
			niscOrderId,
			reason: "failure is no longer an empty registrar balance",
		});
		return false;
	}

	const now = new Date();
	await db.transaction(async (tx) => {
		await tx
			.update(niscOrder)
			.set({
				status: "PENDING",
				failureReason: null,
				processedAt: null,
				completedAt: null,
				updatedAt: now,
			})
			.where(eq(niscOrder.id, order.id));
		await tx
			.update(niscOrderItem)
			.set({ status: "PENDING", provisioningError: null, updatedAt: now })
			.where(
				and(
					eq(niscOrderItem.niscOrderId, order.id),
					inArray(niscOrderItem.status, ["FAILED", "SKIPPED", "PROCESSING"]),
				),
			);
	});

	await niscLog("registrar_balance_retry_started", { niscOrderId, attempt: "automatic" });
	return true;
}

/** True when a payment receipt was attempted, failed, and no later receipt send succeeded. */
export async function paymentReceiptNeedsFollowUp(niscOrderId: string): Promise<boolean> {
	const rows = await db
		.select({
			step: niscOrderProcessingLog.step,
			payload: niscOrderProcessingLog.payload,
			createdAt: niscOrderProcessingLog.createdAt,
		})
		.from(niscOrderProcessingLog)
		.where(eq(niscOrderProcessingLog.niscOrderId, niscOrderId));

	let failedAt = 0;
	let sentAt = 0;
	for (const row of rows) {
		if (!row.payload || typeof row.payload !== "object" || Array.isArray(row.payload)) continue;
		if ((row.payload as Record<string, unknown>).emailType !== "payment_receipt") continue;
		const at = row.createdAt ? new Date(row.createdAt).getTime() : 0;
		if (row.step === "worker_email_failed") failedAt = Math.max(failedAt, at);
		if (row.step === "worker_email_sent") sentAt = Math.max(sentAt, at);
	}
	return failedAt > 0 && sentAt < failedAt;
}

export async function hasSentOrderEmail(niscOrderId: string, emailType: string): Promise<boolean> {
	const rows = await db
		.select({ payload: niscOrderProcessingLog.payload })
		.from(niscOrderProcessingLog)
		.where(
			and(
				eq(niscOrderProcessingLog.niscOrderId, niscOrderId),
				eq(niscOrderProcessingLog.step, "worker_email_sent"),
			),
		);
	return rows.some((row) => {
		const payload = row.payload;
		if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
		return (payload as Record<string, unknown>).emailType === emailType;
	});
}

/** Attach a payment-email failure to the order, when the order already exists. */
export async function recordPaymentEmailFailure(params: {
	paymentTransactionId: string;
	error: unknown;
}): Promise<void> {
	const message = params.error instanceof Error ? params.error.message : String(params.error);
	const [order] = await db
		.select({ id: niscOrder.id })
		.from(niscOrder)
		.where(eq(niscOrder.paymentTransactionId, params.paymentTransactionId))
		.limit(1);
	if (!order) {
		console.error("[Nisc] payment email failed before an order existed:", message);
		return;
	}
	await niscLog("worker_email_failed", {
		niscOrderId: order.id,
		recipients: "customer",
		emailType: "payment_receipt",
		error: message,
	});
}
