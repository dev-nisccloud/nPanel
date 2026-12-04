/**
 * Plain-language decisions for Nisc order emails.
 * No database and no sending, so the rules can be tested on their own.
 */

/** Shared staff mailbox. Super-admin users are added beside this, not instead of it. */
export const NISC_ORDER_STAFF_MAILBOX = "billing@nisccloud.com";

export const MAX_REGISTRAR_BALANCE_RETRIES = 2;

const FIRST_RETRY_DELAY_SECONDS = 15 * 60;
const SECOND_RETRY_DELAY_SECONDS = 60 * 60;

export function staffOrderRecipients(adminEmails: readonly string[]): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const raw of [NISC_ORDER_STAFF_MAILBOX, ...adminEmails]) {
		const email = raw.trim();
		const key = email.toLowerCase();
		if (!email.includes("@") || seen.has(key)) continue;
		seen.add(key);
		out.push(email);
	}
	return out;
}

/** True only when the registrar (or host) refused because its own account was empty. */
export function isRegistrarBalanceFailure(text: string): boolean {
	const value = text.toLowerCase();
	return (
		/insufficient.{0,48}(balance|funds|fund|credit)/.test(value) ||
		/(balance|funds|fund|credit).{0,48}insufficient/.test(value) ||
		/not enough.{0,24}(balance|funds|fund|credit)/.test(value) ||
		/low balance/.test(value) ||
		/balance is too low/.test(value)
	);
}

export function readBalanceRetryCount(metadata: unknown): number {
	if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return 0;
	const value = (metadata as Record<string, unknown>).registrarBalanceAutoRetries;
	if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return 0;
	return Math.min(Math.floor(value), 100);
}

/**
 * One automatic retry 15 minutes after the first empty-balance failure, then one
 * more an hour after the second. After that a person retries from the order screen.
 */
export function planRegistrarBalanceRetry(
	metadata: unknown,
	failureText: string,
): { attempt: number; delaySeconds: number } | null {
	if (!isRegistrarBalanceFailure(failureText)) return null;
	const count = readBalanceRetryCount(metadata);
	if (count >= MAX_REGISTRAR_BALANCE_RETRIES) return null;
	const attempt = count + 1;
	return {
		attempt,
		delaySeconds: attempt === 1 ? FIRST_RETRY_DELAY_SECONDS : SECOND_RETRY_DELAY_SECONDS,
	};
}

export function withBalanceRetryCount(metadata: unknown, attempt: number): Record<string, unknown> {
	const base =
		metadata && typeof metadata === "object" && !Array.isArray(metadata)
			? { ...(metadata as Record<string, unknown>) }
			: {};
	base.registrarBalanceAutoRetries = attempt;
	return base;
}

/** What to show a person when a send throws. Already-plain sentences are kept. */
export function explainEmailSendFailure(raw: string): string {
	const text = raw.replace(/\s+/g, " ").trim();
	if (/function wrapper|commonjs module/i.test(text)) {
		return "The email could not be built on this server.";
	}
	if (/timed? ?out|econnrefused|econnreset|fetch failed|network/i.test(text)) {
		return "The email service did not respond. Try again.";
	}
	if (text.length > 0 && text.length <= 180 && !/\bat\s+\S+\s+\(/.test(text)) {
		return text;
	}
	return "The email could not be sent.";
}

const EMAIL_TYPE_LABELS: Record<string, string> = {
	order_received: "order received",
	order_confirmation: "order confirmation",
	order_still_finishing: "payment received",
	payment_receipt: "payment receipt",
	invoice: "invoice",
	staff_order: "staff alert",
};

function payloadEmailType(payload: unknown): string | null {
	if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
	const value = (payload as Record<string, unknown>).emailType;
	return typeof value === "string" && value.trim() ? value.trim() : null;
}

function payloadError(payload: unknown): string {
	if (!payload || typeof payload !== "object" || Array.isArray(payload)) return "";
	const value = (payload as Record<string, unknown>).error;
	return typeof value === "string" ? value : "";
}

/**
 * The newest email send that failed and was not followed by a success of the same kind.
 * Returns a sentence for the order screen, or null.
 */
export function latestEmailFailureNotice(
	logs: readonly { step: string; createdAt: string | Date; payload: unknown }[],
): string | null {
	const emailLogs = logs
		.filter((log) => log.step === "worker_email_failed" || log.step === "worker_email_sent")
		.slice()
		.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

	let newest: (typeof emailLogs)[number] | null = null;
	for (const log of emailLogs) {
		if (log.step !== "worker_email_failed") continue;
		const emailType = payloadEmailType(log.payload);
		const laterSuccess = emailLogs.some(
			(other) =>
				other.step === "worker_email_sent" &&
				payloadEmailType(other.payload) === emailType &&
				new Date(other.createdAt).getTime() >= new Date(log.createdAt).getTime(),
		);
		if (!laterSuccess) newest = log;
	}
	if (!newest) return null;
	const emailType = payloadEmailType(newest.payload);
	const label = (emailType && EMAIL_TYPE_LABELS[emailType]) || "email";
	return `The ${label} email did not send. ${explainEmailSendFailure(payloadError(newest.payload))}`;
}
