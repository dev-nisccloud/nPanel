import { TRPCError } from "@trpc/server";
import type { ServiceOrderCreateInput } from "./schemas";
import { type ServiceOrderPublicFieldKey } from "./public-fields";

type Line = NonNullable<ServiceOrderCreateInput["lineItems"]>[number];

function asRecord(value: unknown): Record<string, unknown> {
	if (!value || typeof value !== "object" || Array.isArray(value)) return {};
	return { ...(value as Record<string, unknown>) };
}

function roundMoney(amount: number): number {
	return Math.round(amount * 100) / 100;
}

export function applyPublicEdits(params: {
	current: ServiceOrderCreateInput;
	incoming: ServiceOrderCreateInput;
	allowed: ReadonlySet<ServiceOrderPublicFieldKey>;
	existingLineIds: ReadonlySet<string>;
	existingLineMetadata: ReadonlyMap<string, unknown>;
}): ServiceOrderCreateInput {
	const { current, incoming, allowed } = params;
	const from = asRecord(current.fromDetails);
	const incomingFrom = asRecord(incoming.fromDetails);
	const customer = asRecord(current.customerDetails);
	const incomingCustomer = asRecord(incoming.customerDetails);
	const authorization = asRecord(current.authorization);
	const incomingAuthorization = asRecord(incoming.authorization);
	const next: ServiceOrderCreateInput = { ...current, lineItems: current.lineItems };

	const copyFrom = (field: ServiceOrderPublicFieldKey, jsonKey: string) => {
		if (allowed.has(field)) from[jsonKey] = incomingFrom[jsonKey];
	};
	copyFrom("yourEmail", "email");
	copyFrom("yourName", "name");
	copyFrom("yourAddress", "address");
	copyFrom("yourCity", "city");
	copyFrom("yourState", "state");
	copyFrom("yourZip", "zip");
	copyFrom("yourCountry", "country");
	copyFrom("yourTaxId", "taxId");
	if (allowed.has("preparedBy")) {
		from.preparedBy = incomingFrom.preparedBy;
		next.preparedBy = incoming.preparedBy;
	}

	const copyCustomer = (field: ServiceOrderPublicFieldKey, jsonKey: string, column?: keyof ServiceOrderCreateInput) => {
		if (!allowed.has(field)) return;
		customer[jsonKey] = incomingCustomer[jsonKey];
		if (column) next[column] = incoming[column] as never;
	};
	copyCustomer("companyName", "name", "customerName");
	copyCustomer("contactPerson", "contactPerson", "contactPerson");
	copyCustomer("email", "email", "customerEmail");
	copyCustomer("billingEmail", "billingEmail", "billingEmail");
	copyCustomer("phone", "phone", "phone");
	copyCustomer("companyAddress", "address");
	copyCustomer("companyCity", "city");
	copyCustomer("companyState", "state");
	copyCustomer("companyZip", "zip");
	copyCustomer("companyCountry", "country");
	copyCustomer("companyTaxId", "taxId");

	if (allowed.has("currency") && incoming.currency) next.currency = incoming.currency;
	if (allowed.has("note")) next.note = incoming.note;
	if (allowed.has("discount")) next.discount = incoming.discount;
	if (allowed.has("taxPercentage")) next.taxPercentage = incoming.taxPercentage;
	if (allowed.has("issueDate")) next.issueDate = incoming.issueDate;
	if (allowed.has("validUntil")) next.validUntil = incoming.validUntil;
	if (allowed.has("paymentTerms")) next.paymentTerms = incoming.paymentTerms;

	const copyAuth = (field: ServiceOrderPublicFieldKey, jsonKey: string) => {
		if (allowed.has(field)) authorization[jsonKey] = incomingAuthorization[jsonKey];
	};
	const copySignature = (field: ServiceOrderPublicFieldKey, prefix: "client" | "nisc") => {
		if (!allowed.has(field)) return;
		const url = incomingAuthorization[`${prefix}Signature`];
		if (url == null || url === "") {
			authorization[`${prefix}Signature`] = "";
			authorization[`${prefix}SignatureKey`] = "";
			authorization[`${prefix}SignedAt`] = "";
			return;
		}
		if (typeof url !== "string" || url.length > 500 || !/^https?:\/\//i.test(url)) {
			throw new TRPCError({ code: "BAD_REQUEST", message: "The signature could not be saved." });
		}
		authorization[`${prefix}Signature`] = url;
		const key = incomingAuthorization[`${prefix}SignatureKey`];
		authorization[`${prefix}SignatureKey`] =
			typeof key === "string" && key.startsWith("uploads/images/") && key.length <= 300 ? key : "";
		const signedAt = incomingAuthorization[`${prefix}SignedAt`];
		authorization[`${prefix}SignedAt`] = typeof signedAt === "string" && signedAt.length <= 40 ? signedAt : "";
	};
	copyAuth("clientSignatoryName", "clientName");
	copyAuth("clientSignatoryTitle", "clientTitle");
	copyAuth("clientSignatoryDate", "clientDate");
	copyAuth("niscSignatoryName", "niscName");
	copyAuth("niscSignatoryTitle", "niscTitle");
	copyAuth("niscSignatoryDate", "niscDate");
	copySignature("clientSignature", "client");
	copySignature("niscSignature", "nisc");

	if (allowed.has("items")) {
		next.lineItems = (incoming.lineItems ?? []).map((item, index) => sanitizeLine(item, index, params));
	}

	next.fromDetails = from;
	next.customerDetails = customer;
	next.authorization = authorization;

	const lines = next.lineItems ?? [];
	const subtotal = lines.reduce((sum, item) => {
		const price = Number(item.price ?? 0);
		const qty = item.quantity ?? 1;
		const line = Number.isFinite(price) ? price * qty : 0;
		return sum + line;
	}, 0);
	const discount = Number(next.discount ?? 0) || 0;
	const taxPercentage = next.taxPercentage ?? 0;
	const tax = Math.max(0, subtotal - discount) * (taxPercentage / 100);
	next.subtotal = String(roundMoney(subtotal));
	next.tax = String(roundMoney(tax));
	next.vat = String(roundMoney(tax));
	next.amount = String(roundMoney(subtotal - discount + tax));
	return next;
}

function sanitizeLine(
	item: Line,
	index: number,
	params: {
		existingLineIds: ReadonlySet<string>;
		existingLineMetadata: ReadonlyMap<string, unknown>;
	},
): Line {
	if (item.id && !params.existingLineIds.has(item.id)) {
		throw new TRPCError({ code: "BAD_REQUEST", message: "A line on this order could not be updated." });
	}
	return {
		id: item.id,
		position: index,
		category: item.category,
		name: item.name,
		primaryDomain: item.primaryDomain,
		quantity: item.quantity,
		billingCycle: item.billingCycle,
		price: item.price,
		total: item.total,
		metadata: item.id ? (params.existingLineMetadata.get(item.id) as Line["metadata"]) : undefined,
	};
}
