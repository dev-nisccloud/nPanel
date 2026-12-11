import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { currencyList } from "../currency-map";
import { pdfTypography, pdfUtils } from "../pdf-styles";
import { buildTisReceiptTotals, formatTisMoney, tisCreditNoteBandLines, tisTaxTypeWithRateLabel, } from "../tis-receipt-totals";
const hasLineAmount = (amount) => amount !== undefined && amount !== null && `${amount}` !== "";
/** Shared with the header row so QTY, price, and amount stay in one column. */
const QTY_COL_WIDTH = 48;
const PRICE_COL_WIDTH = 78;
const AMOUNT_COL_WIDTH = 108;
const LINE_EDGE = 40;
function LineItemDescriptionCell({ text, lineStyle, compactLineItems, }) {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const body = lines.length > 0 ? lines : [text];
    return (_jsx(View, { style: { width: "100%", minWidth: 0 }, children: body.map((line, index) => (_jsx(View, { wrap: true, style: {
                width: "100%",
                marginTop: index > 0 ? (compactLineItems ? 2 : 4) : 0,
            }, children: _jsx(Text, { wrap: true, style: { ...lineStyle, width: "100%" }, children: line }) }, `${index}-${line.slice(0, 24)}`))) }));
}
export const InvoiceDetailsPdf = ({ note, discount, taxRate, items, currency = "KES", compactLineItems = false, negateAmounts = false, taxBuckets, isCopyReceipt = false, }) => {
    const lineText = compactLineItems
        ? pdfTypography.itemLineCompact
        : pdfTypography.itemDescription;
    const headerText = compactLineItems
        ? pdfTypography.itemLineHeaderCompact
        : pdfTypography.title;
    const totalsText = compactLineItems
        ? { ...pdfTypography.itemDescription, fontSize: 8, fontWeight: "medium" }
        : pdfTypography.itemDescription;
    const currencyType = currency;
    const currencyDetails = currencyList.find((currency) => currency.value.toLowerCase() === currencyType.toLowerCase())?.details;
    const symbol = currencyDetails?.currencySymbol ?? "";
    const itemsNormalized = items.map((item) => ({
        ...item,
        amount: item.amount !== undefined &&
            item.amount !== null &&
            `${item.amount}` !== ""
            ? roundMoney2(Number(item.amount))
            : item.amount,
    }));
    const totals = buildTisReceiptTotals({
        items: itemsNormalized,
        discount,
        taxRate,
        taxBuckets,
    });
    const sign = negateAmounts ? -1 : 1;
    return (_jsxs(View, { children: [_jsxs(View, { style: {
                    ...pdfUtils.flexRowItemCenter,
                    paddingVertical: compactLineItems ? 6 : 12,
                }, children: [_jsx(View, { style: { flex: 1, minWidth: 0, paddingLeft: LINE_EDGE, paddingRight: 8 }, children: _jsx(Text, { style: headerText, children: "Description" }) }), _jsx(Text, { style: { ...headerText, width: QTY_COL_WIDTH, textAlign: "right" }, children: "QTY" }), _jsx(Text, { style: { ...headerText, width: PRICE_COL_WIDTH, textAlign: "right" }, children: "Price" }), _jsx(Text, { style: { ...headerText, width: AMOUNT_COL_WIDTH, paddingRight: LINE_EDGE, textAlign: "right" }, children: "Amount" })] }), itemsNormalized.map(({ itemDescription, amount, qty, billingCycle, etimsTaxTyCd }, index) => {
                const taxRateLabel = tisTaxTypeWithRateLabel(etimsTaxTyCd);
                const containerStyle = {
                    paddingVertical: compactLineItems ? 5 : 14,
                    ...pdfUtils.borderBottom,
                    ...pdfUtils.flexRowItemStart,
                };
                const borderStyle = index === 0 ? pdfUtils.borderTop : {};
                return (_jsxs(View, { style: {
                        ...containerStyle,
                        ...borderStyle,
                    }, children: [_jsxs(View, { style: { flex: 1, minWidth: 0, paddingLeft: LINE_EDGE, paddingRight: 8 }, children: [_jsx(LineItemDescriptionCell, { text: itemDescription ?? "", lineStyle: lineText, compactLineItems: !!compactLineItems }), billingCycle && (_jsxs(Text, { style: { ...lineText, fontSize: compactLineItems ? 7 : 9, color: "#666", marginTop: compactLineItems ? 2 : 4 }, children: ["Billing: ", formatBillingCycle(billingCycle)] })), taxRateLabel && !(itemDescription ?? "").includes(taxRateLabel) && (_jsx(Text, { style: { ...lineText, fontSize: compactLineItems ? 7 : 9, color: "#666", marginTop: compactLineItems ? 2 : 4 }, children: taxRateLabel }))] }), _jsx(Text, { style: { ...lineText, width: QTY_COL_WIDTH, textAlign: "right" }, children: qty ? qty : "-" }), _jsx(Text, { wrap: true, style: { ...lineText, width: PRICE_COL_WIDTH, textAlign: "right" }, children: hasLineAmount(amount) ? formatPdfMoney(sign * Number(amount)) : "" }), _jsxs(Text, { wrap: true, style: { ...lineText, width: AMOUNT_COL_WIDTH, paddingRight: LINE_EDGE, textAlign: "right" }, children: [currencyDetails?.currencySymbol, hasLineAmount(amount) && ` ${formatPdfMoney(sign * (qty ? +qty : 1) * Number(amount))}`] })] }, index));
            }), note ? (_jsx(View, { style: { width: "50%", paddingTop: 24 }, children: _jsxs(View, { style: { paddingHorizontal: 40 }, children: [_jsx(Text, { style: headerText, children: "Note" }), _jsx(Text, { style: lineText, children: note })] }) })) : (_jsx(View, { style: { paddingTop: 24 } })), _jsxs(View, { wrap: false, style: { width: "50%", alignSelf: "flex-end" }, children: [_jsx(TisTotalsBlock, { totals: totals, symbol: symbol, sign: sign, negateAmounts: negateAmounts, compactLineItems: compactLineItems, totalsText: totalsText }), _jsx(TisTaxTablePdf, { totals: totals, symbol: symbol, sign: sign, compactLineItems: compactLineItems, totalsText: totalsText })] }), isCopyReceipt ? (_jsx(View, { wrap: false, style: { width: "100%", paddingHorizontal: 40, paddingTop: compactLineItems ? 6 : 12 }, children: _jsx(Text, { style: {
                        fontSize: (Number(totalsText.fontSize) || 9) * 2,
                        fontWeight: "bold",
                        textAlign: "center",
                        color: "#111827",
                    }, children: "THIS IS NOT AN OFFICIAL RECEIPT" }) })) : null] }));
};
function money(symbol, n) {
    return `${symbol} ${formatTisMoney(n)}`;
}
function TotalsRow({ label, value, compactLineItems, totalsText, bold, border = true, }) {
    return (_jsxs(View, { style: {
            marginHorizontal: 40,
            paddingVertical: compactLineItems ? 3 : 6,
            ...pdfUtils.flexRowItemCenter,
            ...(border ? pdfUtils.borderBottom : {}),
        }, children: [_jsx(Text, { style: { ...totalsText, flex: 1 }, children: label }), _jsx(Text, { wrap: true, style: {
                    ...totalsText,
                    flex: 1,
                    textAlign: "right",
                    fontWeight: bold
                        ? "bold"
                        : totalsText && typeof totalsText === "object" && "fontWeight" in totalsText
                            ? totalsText.fontWeight
                            : undefined,
                    flexWrap: "wrap",
                }, children: value })] }));
}
function TisTotalsBlock({ totals, symbol, sign, negateAmounts, compactLineItems, totalsText, }) {
    const row = (label, amount, opts) => (_jsx(TotalsRow, { label: label, value: opts?.count
            ? String(amount)
            : opts?.parens
                ? `(${formatTisMoney(Math.abs(amount))})`
                : money(symbol, sign * amount), compactLineItems: compactLineItems, totalsText: totalsText, bold: opts?.bold, border: opts?.border }, label));
    if (negateAmounts) {
        const bands = tisCreditNoteBandLines(totals);
        return (_jsxs(View, { wrap: false, children: [row("Total", totals.total), bands.map((band) => (_jsxs(View, { children: [row(band.taxableLabel, band.taxable), row(band.taxLabel, band.vat)] }, band.taxableLabel))), row("Total Tax", totals.vat), row("Items Number", totals.itemCount, { border: false, count: true })] }));
    }
    return (_jsxs(View, { wrap: false, children: [row("Total before discount", totals.totalBeforeDiscount), totals.discountAwarded
                ? row("Total discount awarded", totals.discountAwarded, { parens: true })
                : null, row("Sub total", totals.subTotal), row("VAT", totals.vat), row("Total", totals.total, { bold: true }), row("Items Number", totals.itemCount, { count: true })] }));
}
function TisTaxTablePdf({ totals, symbol, sign, compactLineItems, totalsText, }) {
    const cell = { ...totalsText, fontSize: compactLineItems ? 7 : 8 };
    return (_jsxs(View, { wrap: false, style: {
            marginHorizontal: 40,
            marginTop: compactLineItems ? 6 : 10,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: "#9ca3af",
        }, children: [_jsxs(View, { style: { ...pdfUtils.flexRowItemCenter, borderBottomWidth: 1, borderBottomStyle: "solid", borderBottomColor: "#9ca3af" }, children: [_jsx(Text, { style: { ...cell, flex: 1.1, padding: 4 }, children: "Rate" }), _jsx(Text, { style: { ...cell, flex: 1.4, padding: 4, textAlign: "right" }, children: "Taxable Amount" }), _jsx(Text, { style: { ...cell, flex: 1, padding: 4, textAlign: "right" }, children: "VAT" })] }), totals.taxTable.map((row) => (_jsxs(View, { style: { ...pdfUtils.flexRowItemCenter, borderBottomWidth: 1, borderBottomStyle: "solid", borderBottomColor: "#e5e7eb" }, children: [_jsx(Text, { style: { ...cell, flex: 1.1, padding: 4 }, children: row.rateLabel }), _jsx(Text, { style: { ...cell, flex: 1.4, padding: 4, textAlign: "right" }, children: money(symbol, sign * row.taxable) }), _jsx(Text, { style: { ...cell, flex: 1, padding: 4, textAlign: "right" }, children: money(symbol, sign * row.vat) })] }, row.band)))] }));
}
const roundMoney2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const addCommasToNumber = (number) => {
    const fixed = roundMoney2(number);
    let numberString = fixed.toFixed(2);
    const parts = numberString.split(".");
    const whole = parts[0] ?? "";
    parts[0] = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
};
const formatPdfMoney = (n) => addCommasToNumber(n);
const formatBillingCycle = (cycle) => {
    const cycleMap = {
        '__unset__': 'None',
        'one-time': 'One Time',
        'monthly': 'Monthly',
        'quarterly': 'Quarterly',
        'annually': 'Annually',
        'biennially': 'Biennially',
    };
    return cycleMap[cycle] || cycle;
};
