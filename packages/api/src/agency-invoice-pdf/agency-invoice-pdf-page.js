import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Page, Text } from "@react-pdf/renderer";
import { InvoicePageFooter } from "./components/invoice-page-footer";
import { PdfDetails } from "./components/pdf-details";
import { pdfContainers } from "./pdf-styles";
import { ensureEtimsPrintFields } from "../lib/etims-fiscal-fields";
import { isKraCopyReceiptLabel, isKraCopySalesType } from "../lib/etims-scu-print";
/**
 * Single A4 invoice page. Payment details and the KRA SCU footer repeat on every page.
 */
export function AgencyInvoicePdfPage({ yourDetails, companyDetails, invoiceDetails, paymentDetails, invoiceTerms, etimsFiscal, qrCodeDataUrl, documentTitle, }) {
    const isCreditNote = (documentTitle ?? "").toLowerCase().includes("credit");
    const isCopyReceipt = Boolean(invoiceDetails.isCopyReceipt) ||
        isKraCopySalesType(etimsFiscal?.salesTyCd) ||
        isKraCopyReceiptLabel(etimsFiscal?.receiptLabel);
    const fiscal = ensureEtimsPrintFields(etimsFiscal, {
        tisReceiptNumber: invoiceTerms.invoiceNumber ?? etimsFiscal?.tisReceiptNumber ?? null,
        tisIssuedAt: invoiceTerms.issueDate ?? null,
        originalCuInvoiceNo: invoiceTerms.originalCuInvoiceNo ?? null,
        itemCount: invoiceDetails.items.length,
        isCreditNote,
        sdcId: etimsFiscal?.sdcId ?? invoiceTerms.scuId ?? null,
        salesTyCd: etimsFiscal?.salesTyCd,
    });
    return (_jsxs(Page, { size: "A4", style: pdfContainers.pageWithEtimsFooter, children: [isCopyReceipt ? (_jsx(Text, { fixed: true, style: {
                    position: "absolute",
                    top: 320,
                    left: 40,
                    right: 40,
                    textAlign: "center",
                    fontSize: 72,
                    fontWeight: "bold",
                    color: "#9ca3af",
                    opacity: 0.16,
                    letterSpacing: 10,
                    transform: "rotate(-28deg)",
                }, children: "COPY" })) : null, _jsx(InvoicePageFooter, { fields: fiscal, qrCodeDataUrl: qrCodeDataUrl, paymentDetails: paymentDetails }), _jsx(PdfDetails, { companyDetails: companyDetails, invoiceDetails: invoiceDetails, invoiceTerms: invoiceTerms, yourDetails: yourDetails, documentTitle: documentTitle }), _jsx(Text, { fixed: true, style: {
                    position: "absolute",
                    bottom: 2,
                    right: 40,
                    fontSize: 8,
                    color: "#6b7280",
                }, render: ({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}` })] }));
}
