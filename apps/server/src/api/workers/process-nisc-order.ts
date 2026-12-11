import { Context } from "hono";
import { db, eq } from "@npanel/db";
import { niscOrder, user as userTable } from "@npanel/db/schema";
import { getQStashSigningKeys } from "@npanel/api/lib/qstash/client";
import { processNiscOrder } from "@npanel/api/lib/nisc-order-processor";
import { niscLog } from "@npanel/api/lib/nisc-order-logger";
import {
	renderOrderConfirmationEmail,
	renderNiscOrderConfirmationEmail,
	renderNiscOrderFailedEmail,
	renderNiscOrderStillFinishingEmail,
} from "@npanel/api/lib/email-templates";
import { staffOrderRecipients } from "@npanel/api/lib/nisc-order-email-notices";
import {
	hasSentOrderEmail,
	paymentReceiptNeedsFollowUp,
	prepareRegistrarBalanceRetry,
	scheduleRegistrarBalanceRetry,
} from "@npanel/api/lib/nisc-order-balance-retry";
import { sendEmail, sendEmailBatch } from "@npanel/api/lib/email";
import {
	niscOrderSkipsInvoice,
	runPreProvisioningInvoiceForOrder,
} from "@npanel/api/lib/nisc-order-invoice-delivery";
import { formatNiscDateTime } from "@npanel/api/lib/nisc-datetime-format";
import { buildNiscOrderReceivedEmailItems } from "@npanel/api/lib/nisc-order-received-email";
import { verifySignature } from "../../lib/qstash-verify";
import { parseJsonObject } from "../../lib/json-body";
import { getNormalizedPublicAppUrl, joinPublicAppPath } from "@npanel/api/lib/public-app-url";
import { resolveNiscCustomerNotificationRecipient } from "@npanel/api/lib/nisc-order-invoice-billing";

interface NiscOrderPayload {
	niscOrderId: string;
	registrarBalanceRetry?: boolean;
}

export async function handleProcessNiscOrder(c: Context) {
	const request = c.req.raw;
	await niscLog("worker_request_received", { step: "start" });

	try {
		const signingKeys = getQStashSigningKeys();
		await verifySignature(request, {
			currentSigningKey: signingKeys.current ?? undefined,
			nextSigningKey: signingKeys.next ?? undefined,
		});
		await niscLog("worker_signature_verified", { step: "signature_ok" });
	} catch (error) {
		await niscLog("worker_signature_failed", { step: "signature_invalid" });
		return c.json({ error: "Invalid QStash signature" }, 401);
	}

	let body: NiscOrderPayload;
	try {
		body = parseJsonObject(await request.clone().json()) as typeof body;
	} catch {
		await niscLog("worker_invalid_body", { step: "json_parse_failed" });
		return c.json({ error: "Invalid JSON body" }, 400);
	}

	const { niscOrderId } = body;
	if (body.registrarBalanceRetry === true && niscOrderId) {
		const ready = await prepareRegistrarBalanceRetry(niscOrderId);
		if (!ready) {
			return c.json({ message: "Registrar balance retry skipped", niscOrderId });
		}
	}
	if (!niscOrderId) {
		await niscLog("worker_missing_payload", { step: "missing_niscOrderId" });
		return c.json({ error: "Missing niscOrderId" }, 400);
	}
	await niscLog("worker_payload_parsed", { niscOrderId, step: "payload_ok" });

	const order = await db.query.niscOrder.findFirst({
		where: eq(niscOrder.id, niscOrderId),
		with: {
			user: { columns: { email: true, name: true } },
			team: { columns: { createdById: true, slug: true } },
			orderItems: {
				with: {
					product: { columns: { name: true, serviceType: true } },
					productPlan: { columns: { name: true } },
				},
			},
		},
	});

	if (!order) {
		await niscLog("worker_order_not_found", { niscOrderId });
		return c.json({ error: "Order not found" }, 404);
	}

	await niscLog("worker_order_loaded", {
		niscOrderId,
		orderNumber: order.orderNumber,
		status: order.status,
		itemCount: order.orderItems.length,
	});

	if (order.status !== "PENDING" && order.status !== "PROCESSING") {
		await niscLog("worker_order_skip_not_pending", { niscOrderId, status: order.status });
		return c.json({ message: "Order already processed", status: order.status }, 200);
	}

	try {
		await runPreProvisioningInvoiceForOrder(niscOrderId);

		await niscLog("worker_processor_start", { niscOrderId });
		const result = await processNiscOrder(niscOrderId);
		const skipCustomerEmails = niscOrderSkipsInvoice(order.metadata);
		await niscLog("worker_processor_done", {
			niscOrderId,
			ok: result.ok,
			status: result.status,
			failureReason: result.failureReason ?? null,
		});

		const orderAfter = await db.query.niscOrder.findFirst({
			where: eq(niscOrder.id, niscOrderId),
			with: {
				orderItems: {
					with: {
						product: { columns: { name: true, serviceType: true } },
						productPlan: { columns: { name: true } },
					},
				},
			},
		});

		getNormalizedPublicAppUrl();
		const orderLink = joinPublicAppPath(
			`/hq/nisc-service-orders?order=${encodeURIComponent(niscOrderId)}`,
		);
		const retryLink = joinPublicAppPath("/hq/nisc-service-orders");

		let customerName = order.user?.name ?? null;
		if (!customerName && order.team?.createdById) {
			const creator = await db.query.user.findFirst({
				where: eq(userTable.id, order.team.createdById),
				columns: { name: true },
			});
			customerName = creator?.name ?? null;
		}
		if (!customerName) customerName = "Customer";

		if (
			!skipCustomerEmails &&
			result.ok &&
			result.status === "COMPLETED" &&
			orderAfter
		) {
			const recipient = await resolveNiscCustomerNotificationRecipient({
				teamId: order.teamId,
				userId: order.userId,
			});

			if (recipient) {
				try {
					const customerOrderLink =
						order.team?.slug != null
							? joinPublicAppPath(`/${order.team.slug}/subscriptions`)
							: joinPublicAppPath("/dashboard");
					const { orderItems: confirmationItems, totalAmount: confirmationTotal } =
						buildNiscOrderReceivedEmailItems({
							createdAt: orderAfter.createdAt,
							currency: orderAfter.currency,
							subtotal: orderAfter.subtotal,
							orderItems: orderAfter.orderItems.map((i) => ({
								itemPrice: i.itemPrice,
								itemSubtotal: i.itemSubtotal,
								primaryDomain: i.primaryDomain,
								billingCycle: i.billingCycle,
								description: i.description,
								product: {
									name: i.product?.name ?? "Service",
									serviceType: i.product?.serviceType ?? null,
								},
								productPlan: i.productPlan,
							})),
						});
					const orderConfirmationHtml = await renderOrderConfirmationEmail({
						customerName: recipient.name,
						orderNumber: orderAfter.orderNumber,
						orderDate: formatNiscDateTime(orderAfter.createdAt),
						totalAmount: confirmationTotal,
						currency: orderAfter.currency,
						orderItems: confirmationItems,
						supportEmail: "billing@nisccloud.com",
						supportPhone: "+254 748 777 666",
						orderLink: customerOrderLink,
					});
					await sendEmail({
						to: recipient.email,
						subject: `Order Confirmation - ${orderAfter.orderNumber} from Nisc Cloud®`,
						html: orderConfirmationHtml,
					});
					await niscLog("worker_email_sent", {
						niscOrderId,
						emailType: "order_confirmation",
						recipients: "customer",
					});
				} catch (customerEmailErr) {
					const errMsg = customerEmailErr instanceof Error ? customerEmailErr.message : String(customerEmailErr);
					await niscLog("worker_email_failed", {
						niscOrderId,
						recipients: "customer",
						emailType: "order_confirmation",
						error: errMsg,
					});
				}
			}
		} else if (
			!skipCustomerEmails &&
			orderAfter &&
			(!result.ok || result.status === "PARTIAL")
		) {
			const alreadyTold =
				(await hasSentOrderEmail(niscOrderId, "order_still_finishing")) ||
				(await hasSentOrderEmail(niscOrderId, "order_received"));
			const receiptMissing = await paymentReceiptNeedsFollowUp(niscOrderId);
			if (!alreadyTold && receiptMissing) {
				const recipient = await resolveNiscCustomerNotificationRecipient({
					teamId: order.teamId,
					userId: order.userId,
				});
				if (recipient) {
					try {
						const html = await renderNiscOrderStillFinishingEmail({
							customerName: recipient.name,
							orderNumber: orderAfter.orderNumber,
						});
						await sendEmail({
							to: recipient.email,
							subject: `Payment received for ${orderAfter.orderNumber}`,
							html,
						});
						await niscLog("worker_email_sent", {
							niscOrderId,
							emailType: "order_still_finishing",
							recipients: "customer",
						});
					} catch (customerEmailErr) {
						const errMsg =
							customerEmailErr instanceof Error ? customerEmailErr.message : String(customerEmailErr);
						await niscLog("worker_email_failed", {
							niscOrderId,
							recipients: "customer",
							emailType: "order_still_finishing",
							error: errMsg,
						});
					}
				}
			}
		}

		const superAdmins = await db.query.user.findMany({
			where: (fields, { and, eq }) => and(eq(fields.role, "AGENCY_SUPER_ADMIN"), eq(fields.status, "ACTIVE")),
			columns: { email: true },
		});
		const superAdminEmails = superAdmins
			.map((u) => u.email)
			.filter((e): e is string => typeof e === "string" && e.trim().length > 0);
		const staffEmails = staffOrderRecipients(superAdminEmails);

		if (orderAfter) {
			try {
				if (result.ok && result.status === "COMPLETED") {
					const { orderItems: adminConfirmationItems, totalAmount: adminConfirmationTotal } =
						buildNiscOrderReceivedEmailItems({
							createdAt: orderAfter.createdAt,
							currency: orderAfter.currency,
							subtotal: orderAfter.subtotal,
							orderItems: orderAfter.orderItems.map((i) => ({
								itemPrice: i.itemPrice,
								itemSubtotal: i.itemSubtotal,
								primaryDomain: i.primaryDomain,
								billingCycle: i.billingCycle,
								description: i.description,
								product: {
									name: i.product?.name ?? "Service",
									serviceType: i.product?.serviceType ?? null,
								},
								productPlan: i.productPlan,
							})),
						});
					const html = await renderNiscOrderConfirmationEmail({
						customerName: customerName ?? undefined,
						orderNumber: orderAfter.orderNumber,
						orderDate: formatNiscDateTime(orderAfter.createdAt),
						totalAmount: adminConfirmationTotal,
						currency: orderAfter.currency,
						orderItems: adminConfirmationItems.map((line, idx) => ({
							...line,
							status: orderAfter.orderItems[idx]?.status,
						})),
						orderLink,
					});
					await sendEmailBatch(
						staffEmails.map((to) => ({
							to,
							subject: `[Nisc Admin] Order confirmed: ${orderAfter!.orderNumber}`,
							html,
						})),
					);
					await niscLog("worker_email_sent", {
						niscOrderId,
						emailType: "staff_order",
						recipients: "staff",
					});
				} else if (!result.ok || result.status === "PARTIAL") {
					const failedItems = orderAfter.orderItems
						.filter((i) => i.status === "FAILED")
						.map((i) => ({
							name: [i.product?.name, i.productPlan?.name].filter(Boolean).join(" - ") || i.primaryDomain || "Order item",
							error: i.provisioningError ?? undefined,
						}));
					const html = await renderNiscOrderFailedEmail({
						customerName: customerName ?? undefined,
						orderNumber: orderAfter.orderNumber,
						failedItems: failedItems.length > 0 ? failedItems : undefined,
						failureReason: result.failureReason,
						retryLink,
					});
					await sendEmailBatch(
						staffEmails.map((to) => ({
							to,
							subject: `[Nisc Admin] Order could not be completed: ${orderAfter!.orderNumber}`,
							html,
						})),
					);
					await niscLog("worker_email_sent", {
						niscOrderId,
						emailType: "staff_order",
						recipients: "staff",
					});
				}
			} catch (emailErr) {
				const emailErrMsg = emailErr instanceof Error ? emailErr.message : String(emailErr);
				await niscLog("worker_email_failed", {
					niscOrderId,
					recipients: "staff",
					emailType: "staff_order",
					error: emailErrMsg,
				});
			}
		}

		if (orderAfter && (!result.ok || result.status === "PARTIAL")) {
			const failureText = [result.failureReason, ...orderAfter.orderItems.map((item) => item.provisioningError)]
				.filter((part): part is string => typeof part === "string" && part.length > 0)
				.join("\n");
			await scheduleRegistrarBalanceRetry({
				niscOrderId,
				failureText,
			});
		}

		return c.json({
			success: true,
			niscOrderId,
			status: result.status,
			failureReason: result.failureReason ?? undefined,
		});
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		await niscLog("worker_processor_exception", {
			niscOrderId,
			error: errorMessage,
		});

		const isRetryable =
			errorMessage.includes("timeout") ||
			errorMessage.includes("network") ||
			errorMessage.includes("ECONNREFUSED");

		return c.json(
			{ error: errorMessage, niscOrderId, retryable: isRetryable },
			isRetryable ? 500 : 200
		);
	}
}
