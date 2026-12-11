import { validateWebhook } from "replicate";

/**
 * Replicate signs every webhook with the account signing secret.
 * A missing secret is a refusal: the body is never trusted on its own.
 */
export async function readVerifiedReplicateBody(
	request: Request,
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; error: string }> {
	const secret = process.env.REPLICATE_WEBHOOK_SIGNING_SECRET?.trim();
	if (!secret) {
		console.error("[Webhook][Replicate] Signing secret is not configured");
		return { ok: false, error: "Webhook is not configured" };
	}

	try {
		const body = await request.text();
		const valid = await validateWebhook({
			id: request.headers.get("webhook-id") ?? "",
			timestamp: request.headers.get("webhook-timestamp") ?? "",
			signature: request.headers.get("webhook-signature") ?? "",
			body,
			secret,
		});
		if (!valid) {
			return { ok: false, error: "Invalid webhook signature" };
		}
		const parsed: unknown = JSON.parse(body);
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			return { ok: false, error: "Invalid webhook" };
		}
		return { ok: true, body: parsed as Record<string, unknown> };
	} catch (error) {
		console.error("[Webhook][Replicate] Signature check failed:", error);
		return { ok: false, error: "Invalid webhook signature" };
	}
}
