import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
/* eslint-disable jsx-a11y/alt-text */
import React from "react";
import { Image, Text, View } from "@react-pdf/renderer";
const muted = { fontSize: 6.5, color: "#374151", lineHeight: 1.25 };
const label = { ...muted, fontWeight: "bold" };
const heading = {
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "uppercase",
    marginBottom: 2,
    letterSpacing: 0.3,
};
function display(value) {
    const v = value?.trim();
    return v ? v : "—";
}
function Row({ k, v }) {
    return (_jsxs(Text, { style: muted, wrap: true, children: [_jsxs(Text, { style: label, children: [k, ": "] }), _jsx(Text, { children: display(v) })] }));
}
/**
 * KRA TIS spec v2.0 SCU Information + TIS Information block.
 * Labels always print; values are "—" when not yet provided.
 */
export const EtimsFiscalFooterPdf = ({ fields, qrCodeDataUrl, fixed = true, positioned = true, }) => {
    const internal = fields.intrlDataDashed ?? fields.intrlData;
    const signature = fields.rcptSignDashed ?? fields.rcptSign;
    const scuDateTime = fields.sdcDateTimeDisplay?.trim() ||
        [fields.scuDate, fields.scuTime].filter(Boolean).join(" ");
    return (_jsx(View, { fixed: positioned ? fixed : undefined, style: positioned
            ? {
                position: "absolute",
                bottom: 16,
                left: 40,
                right: 40,
                borderTopWidth: 1,
                borderTopStyle: "solid",
                borderTopColor: "#111827",
                paddingTop: 4,
            }
            : {
                borderTopWidth: 1,
                borderTopStyle: "solid",
                borderTopColor: "#111827",
                paddingTop: 4,
            }, children: _jsxs(View, { style: { flexDirection: "row", alignItems: "flex-start" }, children: [_jsxs(View, { style: { flex: 1, paddingRight: 8 }, children: [_jsx(Text, { style: heading, children: "SCU Information" }), _jsx(Row, { k: "Date", v: scuDateTime }), _jsx(Row, { k: "Control Unit Number", v: fields.sdcId }), _jsx(Row, { k: "Invoice Number", v: fields.cuInvoiceNo }), _jsx(Row, { k: "Internal Data", v: internal }), _jsx(Row, { k: "Receipt Signature", v: signature })] }), _jsxs(View, { style: { flex: 1, paddingRight: qrCodeDataUrl ? 8 : 0 }, children: [_jsx(Text, { style: heading, children: "TIS Information" }), _jsx(Row, { k: "Receipt Number", v: fields.tisReceiptNumber }), _jsx(Row, { k: "Date", v: fields.tisDate }), _jsx(Row, { k: "Time", v: fields.tisTime })] }), qrCodeDataUrl ? (_jsx(View, { style: { width: 58, alignItems: "center" }, children: _jsx(Image, { src: qrCodeDataUrl, style: { width: 52, height: 52 } }) })) : null] }) }));
};
