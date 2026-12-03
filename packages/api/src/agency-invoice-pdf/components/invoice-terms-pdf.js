import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { format } from "date-fns";
import { formatKraSdcDateTimeFull } from "../../lib/etims-scu-print";
import { pdfInvoiceMeta } from "../pdf-styles";
function formatStatusLabel(status) {
    return status.trim().split("_").filter(Boolean).join(" ").toUpperCase();
}
/** Text colors from the hosting Active green, the light unpaid red, and amber for the rest. */
function statusTextColor(status) {
    const key = status.trim().toUpperCase();
    if (key === "PAID")
        return "#166534";
    if (key === "UNPAID")
        return "#991b1b";
    return "#92400e";
}
function formatIssuedAt(issueDate, issuedAtDisplay) {
    const fromKra = issuedAtDisplay?.trim() || formatKraSdcDateTimeFull(issueDate ?? null);
    if (fromKra)
        return fromKra;
    return "-";
}
export const InvoiceTermsPdf = ({ invoiceNumber, scuId, issueDate, issuedAtDisplay, dueDate, originalInvoiceNumber, numberLabel = "INVOICE NO", showDueDate = true, status, }) => {
    const statusLabel = status?.trim() ? formatStatusLabel(status) : "";
    const statusColor = statusTextColor(status ?? "");
    return (_jsx(View, { style: {
            paddingTop: 4,
            paddingBottom: 4,
        }, children: _jsxs(View, { style: {
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
            }, children: [_jsx(View, { style: { flex: 1 } }), _jsxs(View, { style: { flex: 1, alignItems: "flex-end" }, children: [_jsxs(View, { style: pdfInvoiceMeta.rowTerms, children: [_jsx(Text, { style: pdfInvoiceMeta.label, children: numberLabel }), _jsx(Text, { style: [pdfInvoiceMeta.value, { maxWidth: 160, textAlign: "right" }], wrap: true, children: invoiceNumber || "-" })] }), scuId?.trim() ? (_jsxs(View, { style: pdfInvoiceMeta.rowTerms, children: [_jsx(Text, { style: pdfInvoiceMeta.label, children: "SCU ID" }), _jsx(Text, { style: [pdfInvoiceMeta.value, { maxWidth: 160, textAlign: "right" }], wrap: true, children: scuId.trim() })] })) : null, _jsxs(View, { style: pdfInvoiceMeta.rowTerms, children: [_jsx(Text, { style: pdfInvoiceMeta.label, children: "ISSUED" }), _jsx(Text, { wrap: false, style: pdfInvoiceMeta.value, children: formatIssuedAt(issueDate, issuedAtDisplay) })] }), originalInvoiceNumber ? (_jsxs(View, { style: pdfInvoiceMeta.rowTerms, children: [_jsx(Text, { style: pdfInvoiceMeta.label, children: "ORIGINAL INVOICE" }), _jsx(Text, { style: [pdfInvoiceMeta.value, { maxWidth: 160, textAlign: "right" }], wrap: true, children: originalInvoiceNumber })] })) : showDueDate ? (_jsxs(View, { style: pdfInvoiceMeta.rowTerms, children: [_jsx(Text, { style: pdfInvoiceMeta.label, children: "DUE DATE" }), _jsx(Text, { wrap: false, style: pdfInvoiceMeta.value, children: dueDate
                                        ? format(typeof dueDate === "string" ? new Date(dueDate) : dueDate, "dd-MM-yyyy")
                                        : "-" })] })) : null, statusLabel ? (_jsx(View, { style: pdfInvoiceMeta.rowTerms, children: _jsx(Text, { style: { ...pdfInvoiceMeta.value, color: statusColor }, children: statusLabel }) })) : null] })] }) }));
};
