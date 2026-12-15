import type { CreditNoteDetail, InvoiceDetail } from "../routers/invoicing/schemas";
import { extractEtimsFiscalFieldsFromCreditNote, ensureEtimsPrintFields, formatKraSdcDateTimeDisplay } from "../lib/etims-fiscal-fields";
import { resolveCreditNoteEtimsVerificationUrl } from "../lib/credit-note-customer-view";
import { buildInvoicePdfDetails } from "./build-invoice-pdf-details";
import type {
	YourDetails,
	CompanyDetails,
	InvoiceItemDetails,
	PaymentDetails,
	InvoiceTerms,
} from "./types";
import type { EtimsFiscalFields } from "../lib/etims-fiscal-fields";
import { buyerPinDistinctFromSeller } from "./tis-receipt-payment";

export function buildCreditNotePdfDetails(creditNote: CreditNoteDetail): {
	yourDetails: YourDetails;
	companyDetails: CompanyDetails;
	invoiceDetails: InvoiceItemDetails;
	paymentDetails: PaymentDetails;
	invoiceTerms: InvoiceTerms;
	etimsFiscal: EtimsFiscalFields | null;
	documentTitle: string;
} {
	const invoiceLike = {
		...creditNote,
		invoiceNumber: creditNote.creditNumber,
		issueDate: creditNote.issuedAt,
		dueDate: null,
		kraStatus: creditNote.kraStatus,
		kraSignature: creditNote.kraSignature,
		kraReceiptNumber: creditNote.kraReceiptNumber,
		kraVerificationUrl: creditNote.kraVerificationUrl,
		kraQrCode: creditNote.kraQrCode,
		kraSyncResponse: creditNote.kraSyncResponse,
		kraVerifiedDate: creditNote.kraVerifiedDate,
		etimsFiscal: creditNote.etimsFiscal,
	} as unknown as InvoiceDetail;

	const pdfData = buildInvoicePdfDetails(invoiceLike);
	const storedBuyerPin = (creditNote.customerDetails as Record<string, unknown> | null)?.taxId;
	const buyerPin = buyerPinDistinctFromSeller(
		pdfData.invoiceTerms.buyerPin ?? (typeof storedBuyerPin === "string" ? storedBuyerPin : undefined),
		pdfData.yourDetails.yourTaxId,
	);
	const originalCuInvoiceNo =
		creditNote.originalCuInvoiceNo ?? creditNote.etimsFiscal?.originalCuInvoiceNo ?? null;
	const verificationUrl =
		resolveCreditNoteEtimsVerificationUrl(creditNote) ??
		creditNote.etimsFiscal?.verificationUrl ??
		creditNote.kraVerificationUrl ??
		undefined;

	const storedSdcId = creditNote.etimsFiscal?.sdcId ?? pdfData.etimsFiscal?.sdcId ?? null;
	const etimsFiscal =
		extractEtimsFiscalFieldsFromCreditNote(creditNote, {
			tisReceiptNumber: creditNote.creditNumber,
			tisIssuedAt: creditNote.issuedAt,
			originalCuInvoiceNo,
			itemCount: pdfData.invoiceDetails.items.length,
			sdcId: storedSdcId,
		}) ??
		ensureEtimsPrintFields(creditNote.etimsFiscal, {
			isCreditNote: true,
			tisReceiptNumber: creditNote.creditNumber,
			tisIssuedAt: creditNote.issuedAt,
			originalCuInvoiceNo,
			itemCount: pdfData.invoiceDetails.items.length,
			sdcId: storedSdcId,
		});

	return {
		...pdfData,
		invoiceDetails: {
			...pdfData.invoiceDetails,
			negateAmounts: true,
			isCopyReceipt: pdfData.invoiceDetails.isCopyReceipt,
		},
		paymentDetails: {
			etimsVerificationUrl: etimsFiscal?.verificationUrl ?? verificationUrl,
		},
		etimsFiscal,
		invoiceTerms: {
			invoiceNumber: creditNote.creditNumber ?? undefined,
			scuId: etimsFiscal?.sdcId ?? undefined,
			issueDate: creditNote.issuedAt ?? undefined,
			issuedAtDisplay:
				formatKraSdcDateTimeDisplay(etimsFiscal.sdcDateTime) ??
				formatKraSdcDateTimeDisplay(creditNote.issuedAt) ??
				undefined,
			dueDate: undefined,
			originalInvoiceNumber:
				creditNote.originalInvoiceNumber ?? creditNote.invoiceNumber ?? undefined,
			numberLabel: "CREDIT NOTE NO",
			showDueDate: false,
			originalCuInvoiceNo: originalCuInvoiceNo ?? undefined,
			buyerPin,
			status: creditNote.status ?? undefined,
		},
		documentTitle: "Credit Note",
	};
}
