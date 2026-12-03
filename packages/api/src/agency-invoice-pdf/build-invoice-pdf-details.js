import { ensureEtimsPrintFields, extractEtimsFiscalFieldsFromInvoice, formatKraSdcDateTimeDisplay } from "../lib/etims-fiscal-fields";
import { resolveInvoiceEtimsVerificationUrl } from "../lib/etims-receipt-url";
import { formatInvoiceLineItemForPdf, normalizeStoredInvoicePeriodDescription } from "../lib/nisc-order-invoice-line-items";
import { COMPANY_LOGO_URL, resolvePdfLogoUrl } from "../lib/company-branding";
import { isKraCopyReceiptLabel, isKraCopySalesType } from "../lib/etims-scu-print";
import { salesTyCdFromKraPayload } from "../lib/etims-fiscal-fields";
import { resolveLineEtimsTaxBand, taxBucketsFromKraPayload } from "./tis-receipt-totals";
export { COMPANY_LOGO_URL } from "../lib/company-branding";
export { resolveInvoiceEtimsVerificationUrl } from "../lib/etims-receipt-url";
export function buildInvoicePdfDetails(invoice) {
    const fromDetails = invoice.fromDetails ?? {};
    const customerDetails = invoice.customerDetails ?? {};
    const yourDetails = {
        yourName: fromDetails?.name,
        yourEmail: fromDetails?.email,
        yourAddress: fromDetails?.address,
        yourCity: fromDetails?.city,
        yourState: fromDetails?.state,
        yourCountry: fromDetails?.country,
        yourZip: fromDetails?.zip,
        yourTaxId: fromDetails?.taxId,
        yourLogo: resolvePdfLogoUrl((typeof fromDetails?.logoUrl === "string" && fromDetails.logoUrl.trim()
            ? fromDetails.logoUrl
            : COMPANY_LOGO_URL)),
    };
    const companyDetails = {
        companyName: customerDetails?.name ?? invoice.customerName ?? undefined,
        email: customerDetails?.email ?? invoice.customerEmail ?? undefined,
        companyAddress: customerDetails?.address,
        companyCity: customerDetails?.city,
        companyState: customerDetails?.state,
        companyCountry: customerDetails?.country,
        companyZip: customerDetails?.zip,
        companyTaxId: customerDetails?.taxId,
    };
    const invoiceMeta = invoice.metadata && typeof invoice.metadata === "object"
        ? invoice.metadata
        : {};
    const invoiceSource = typeof invoiceMeta.source === "string" ? invoiceMeta.source : null;
    const salesTyCd = salesTyCdFromKraPayload(invoice.kraSyncPayload, invoice.kraSyncResponse) ??
        invoice.etimsFiscal?.salesTyCd ??
        null;
    const isCopyReceipt = isKraCopySalesType(salesTyCd) ||
        isKraCopyReceiptLabel(invoice.etimsFiscal?.receiptLabel);
    const invoiceDetails = {
        note: invoice.note ?? undefined,
        discount: invoice.discount ?? undefined,
        taxRate: invoice.taxPercentage != null ? String(invoice.taxPercentage) : undefined,
        isCopyReceipt,
        items: (invoice.lineItems ?? []).map((li, index, lines) => {
            const lineMeta = li.metadata && typeof li.metadata === "object"
                ? li.metadata
                : {};
            const billingCycle = lineMeta.billingCycle;
            const description = normalizeStoredInvoicePeriodDescription(li.description, {
                invoiceSource,
                lineSource: typeof lineMeta.source === "string" ? lineMeta.source : null,
            });
            return {
                id: li.id,
                itemDescription: formatInvoiceLineItemForPdf(li.name || "Service", description),
                amount: li.price != null ? Number(li.price) : undefined,
                qty: li.quantity ?? undefined,
                billingCycle: typeof billingCycle === "string" && billingCycle !== "__unset__"
                    ? billingCycle
                    : undefined,
                etimsTaxTyCd: resolveLineEtimsTaxBand({
                    metadata: lineMeta,
                    kraPayloads: [invoice.kraSyncPayload, invoice.kraSyncResponse],
                    index,
                    lineCount: lines.length,
                }),
            };
        }),
        currency: invoice.currency ?? "KES",
        compactLineItems: true,
        taxBuckets: taxBucketsFromKraPayload(invoice.kraSyncPayload) ??
            taxBucketsFromKraPayload(invoice.kraSyncResponse) ??
            undefined,
    };
    const storedSdcId = invoice.etimsFiscal?.sdcId ??
        null;
    const etimsFiscal = extractEtimsFiscalFieldsFromInvoice(invoice, {
        tisReceiptNumber: invoice.invoiceNumber,
        tisIssuedAt: invoice.issueDate,
        itemCount: invoiceDetails.items.length,
        sdcId: storedSdcId,
        salesTyCd,
    }) ??
        ensureEtimsPrintFields(invoice.etimsFiscal, {
            tisReceiptNumber: invoice.invoiceNumber,
            tisIssuedAt: invoice.issueDate,
            itemCount: invoiceDetails.items.length,
            sdcId: storedSdcId,
            salesTyCd,
        });
    const invoiceTerms = {
        invoiceNumber: invoice.invoiceNumber ?? undefined,
        scuId: etimsFiscal?.sdcId ?? undefined,
        issueDate: invoice.issueDate ?? undefined,
        issuedAtDisplay: formatKraSdcDateTimeDisplay(etimsFiscal.sdcDateTime) ??
            formatKraSdcDateTimeDisplay(invoice.issueDate) ??
            undefined,
        dueDate: invoice.dueDate ?? undefined,
        buyerPin: customerDetails?.taxId ?? undefined,
        status: invoice.status ?? undefined,
    };
    const storedPayment = invoice.paymentDetails &&
        typeof invoice.paymentDetails === "object" &&
        !Array.isArray(invoice.paymentDetails)
        ? invoice.paymentDetails
        : {};
    const pickPayment = (...keys) => {
        for (const key of keys) {
            const value = storedPayment[key];
            if (typeof value === "string" && value.trim())
                return value.trim();
        }
        return undefined;
    };
    const paymentDetailsFormatted = {
        etimsVerificationUrl: etimsFiscal?.verificationUrl ?? resolveInvoiceEtimsVerificationUrl(invoice),
        bankName: pickPayment("bankName"),
        accountNumber: pickPayment("accountNumber"),
        accountName: pickPayment("accountName"),
        branchName: pickPayment("branchName"),
        branchCode: pickPayment("branchCode"),
        swiftCode: pickPayment("swiftCode"),
        mpesaPaybillNumber: pickPayment("mpesaPaybillNumber", "paybillNumber"),
        mpesaAccountNumber: pickPayment("mpesaAccountNumber"),
        mpesaInstructions: pickPayment("mpesaInstructions", "instructions"),
    };
    return {
        yourDetails,
        companyDetails,
        invoiceDetails,
        paymentDetails: paymentDetailsFormatted,
        invoiceTerms,
        etimsFiscal,
    };
}
