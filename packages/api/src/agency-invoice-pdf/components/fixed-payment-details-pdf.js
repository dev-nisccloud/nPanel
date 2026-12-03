import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import { Text, View } from "@react-pdf/renderer";
/** Company settlement details printed on every invoice page when an invoice has none of its own. */
export const INVOICE_PDF_PAYMENT_DEFAULTS = {
    bankName: "Absa Bank Plc",
    accountNumber: "2052676528",
    accountName: "Nisc Cloud Limited",
    branchName: "Hurlingham",
    branchCode: "045",
    swiftCode: "BARCKENX",
    mpesaPaybillNumber: "303030",
    mpesaAccountNumber: "2052676528",
};
const line = { fontSize: 7, color: "#4b5563", lineHeight: 1.22 };
const heading = {
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "uppercase",
    marginBottom: 2,
    letterSpacing: 0.3,
};
function shown(value, fallback) {
    const trimmed = value?.trim();
    return trimmed ? trimmed : fallback;
}
function Line({ label, value }) {
    return (_jsxs(Text, { style: line, children: [_jsxs(Text, { style: { fontWeight: "bold", color: "#374151" }, children: [label, ": "] }), _jsx(Text, { children: value })] }));
}
/** Bank and M-Pesa, side by side. Always printed; missing fields fall back to the company defaults. */
export function FixedPaymentDetailsPdf({ paymentDetails }) {
    const bank = INVOICE_PDF_PAYMENT_DEFAULTS;
    return (_jsxs(View, { style: {
            flexDirection: "row",
            borderTopWidth: 1,
            borderTopStyle: "dashed",
            borderTopColor: "#d1d5db",
            paddingTop: 4,
            paddingBottom: 4,
        }, children: [_jsxs(View, { style: { flex: 1, paddingRight: 10 }, children: [_jsx(Text, { style: heading, children: "Bank" }), _jsx(Line, { label: "Bank Name", value: shown(paymentDetails?.bankName, bank.bankName) }), _jsx(Line, { label: "Account Number", value: shown(paymentDetails?.accountNumber, bank.accountNumber) }), _jsx(Line, { label: "Account Name", value: shown(paymentDetails?.accountName, bank.accountName) }), _jsx(Line, { label: "Branch", value: shown(paymentDetails?.branchName, bank.branchName) }), _jsx(Line, { label: "Branch Code", value: shown(paymentDetails?.branchCode, bank.branchCode) }), _jsx(Line, { label: "Swift Code", value: shown(paymentDetails?.swiftCode, bank.swiftCode) })] }), _jsx(View, { style: { width: 1, backgroundColor: "#e5e7eb" } }), _jsxs(View, { style: { flex: 1, paddingLeft: 10 }, children: [_jsx(Text, { style: heading, children: "M-Pesa" }), _jsx(Line, { label: "Paybill Number", value: shown(paymentDetails?.mpesaPaybillNumber, bank.mpesaPaybillNumber) }), _jsx(Line, { label: "Account Number", value: shown(paymentDetails?.mpesaAccountNumber, bank.mpesaAccountNumber) }), paymentDetails?.mpesaInstructions?.trim() ? (_jsx(Line, { label: "Instructions", value: paymentDetails.mpesaInstructions.trim() })) : null] })] }));
}
