import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Text, View } from "@react-pdf/renderer";
import { InvoiceHeaderPdf } from "./invoice-header-pdf";
import { InvoiceTermsPdf } from "./invoice-terms-pdf";
import { CompanyDetailsPdf } from "./company-details-pdf";
import { InvoiceDetailsPdf } from "./invoice-details-pdf";
export const PdfDetails = ({ yourDetails, companyDetails, invoiceDetails, invoiceTerms, documentTitle, }) => {
    const isCreditNote = (documentTitle ?? "").toLowerCase().includes("credit");
    const isCopyReceipt = Boolean(invoiceDetails.isCopyReceipt);
    return (_jsxs(View, { children: [_jsx(InvoiceHeaderPdf, { ...yourDetails, documentTitle: documentTitle }), isCopyReceipt ? (_jsx(View, { style: { paddingHorizontal: 40, paddingBottom: 6, alignItems: "center" }, children: _jsx(Text, { style: { fontSize: 14, fontWeight: "bold", letterSpacing: 6, color: "#111827" }, children: "COPY" }) })) : null, isCreditNote ? (_jsxs(View, { style: { paddingHorizontal: 40, paddingBottom: 4 }, children: [invoiceTerms.originalCuInvoiceNo ? (_jsxs(Text, { style: { fontSize: 9, fontWeight: "bold", color: "#111827", marginBottom: 4 }, children: ["ORIGINAL CU INVOICE NO.#: ", invoiceTerms.originalCuInvoiceNo] })) : null, _jsx(Text, { style: { fontSize: 8, fontWeight: "bold", color: "#111827", textTransform: "uppercase" }, children: "Credit note is approved only for original sales receipt" }), invoiceTerms.buyerPin ? (_jsxs(Text, { style: { fontSize: 9, color: "#374151", marginTop: 4 }, children: ["Buyer PIN: ", invoiceTerms.buyerPin] })) : null] })) : null, _jsxs(View, { style: {
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "flex-start",
                    borderBottomWidth: 1,
                    borderBottomStyle: "dashed",
                    borderBottomColor: "#e5e7eb",
                    width: "100%",
                }, children: [_jsx(View, { style: {
                            flex: 1,
                            minWidth: 0,
                            borderRightWidth: 1,
                            borderRightStyle: "dashed",
                            borderRightColor: "#e5e7eb",
                            overflow: 'hidden',
                        }, children: _jsx(CompanyDetailsPdf, { ...companyDetails }) }), _jsx(View, { style: {
                            flex: 1,
                            minWidth: 0,
                            paddingLeft: 20,
                            paddingRight: 40,
                        }, children: _jsx(InvoiceTermsPdf, { ...invoiceTerms }) })] }), _jsx(InvoiceDetailsPdf, { ...invoiceDetails })] }));
};
