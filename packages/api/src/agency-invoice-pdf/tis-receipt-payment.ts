import { kraPaymentTypeLabel } from "../lib/invoice-payment-method";

/** Buyer PIN printed on the receipt. Never the issuing taxpayer's own PIN. */
export function buyerPinDistinctFromSeller(
	buyer: string | null | undefined,
	seller: string | null | undefined,
): string | undefined {
	const pin = buyer?.trim();
	if (!pin) return undefined;
	const sellerPin = seller?.trim();
	if (sellerPin && pin.toUpperCase() === sellerPin.toUpperCase()) return undefined;
	return pin;
}

function asRecord(value: unknown): Record<string, unknown> | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	return value as Record<string, unknown>;
}

function pickStr(...values: unknown[]): string | null {
	for (const value of values) {
		if (typeof value === "string" && value.trim()) return value.trim();
	}
	return null;
}

/**
 * Means of payment for the TIS receipt. Uses the code sent to KRA, then a completed
 * payment on the invoice. Bank and M-Pesa settlement instructions are not this field.
 */
export function resolveReceiptMeansOfPayment(invoice: {
	kraSyncPayload?: unknown;
	kraSyncResponse?: unknown;
	transactions?: Array<{ status?: string | null; method?: string | null }> | null;
}): string | undefined {
	const payload = asRecord(invoice.kraSyncPayload);
	const response = asRecord(invoice.kraSyncResponse);
	const nested = asRecord(response?.data) ?? asRecord(response?.responseBody) ?? response;
	const fromCode = kraPaymentTypeLabel(pickStr(payload?.pmtTyCd, nested?.pmtTyCd));
	if (fromCode) return fromCode;
	const paid = (invoice.transactions ?? []).find(
		(row) => (row.status ?? "").toUpperCase() === "COMPLETED" && row.method?.trim(),
	);
	return kraPaymentTypeLabel(paid?.method) ?? undefined;
}
