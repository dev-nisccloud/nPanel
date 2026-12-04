import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* eslint-disable jsx-a11y/alt-text */
import React from "react";
import { Image, Text, View } from "@react-pdf/renderer";
import { resolvePdfLogoUrl } from "../../lib/company-branding";
import { pdfBrandingLogoBox, pdfPartyDetail, pdfPartyEmphasis } from "../pdf-styles";
export const InvoiceHeaderPdf = ({ yourEmail, yourName, yourAddress, yourCity, yourState, yourCountry, yourLogo, yourLogoWidth, yourTaxId, yourZip, documentTitle = "Invoice", }) => {
    const logoSrc = resolvePdfLogoUrl(yourLogo);
    const logoFrameW = yourLogoWidth ?? pdfBrandingLogoBox.width;
    const logoFrameH = (logoFrameW / pdfBrandingLogoBox.width) * pdfBrandingLogoBox.height;
    return (_jsxs(View, { children: [_jsxs(View, { style: {
                    display: "flex",
                    flexDirection: "row",
                    paddingTop: 4,
                    paddingBottom: 4,
                    paddingLeft: 40,
                    paddingRight: 40,
                    justifyContent: "space-between",
                }, children: [_jsx(View, { style: { justifyContent: "flex-start", alignItems: "flex-start" }, children: logoSrc ? (_jsx(View, { style: { width: logoFrameW, height: logoFrameH }, children: _jsx(Image, { src: logoSrc, style: {
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "contain",
                                    borderRadius: 6,
                                } }) })) : null }), _jsxs(View, { style: { flex: 1, alignItems: "flex-end" }, children: [yourName && (_jsx(Text, { style: { ...pdfPartyEmphasis, marginBottom: 4 }, children: yourName })), yourEmail && (_jsx(Text, { style: { ...pdfPartyDetail, marginBottom: 4 }, children: yourEmail })), _jsxs(View, { style: { alignItems: "flex-end" }, children: [yourAddress && _jsx(Text, { style: { ...pdfPartyDetail, marginBottom: 2 }, children: yourAddress }), (yourCity || yourState || yourZip) && (_jsxs(Text, { style: { ...pdfPartyDetail, marginBottom: 2 }, children: [yourCity, ", ", yourState, " ", yourZip] })), yourCountry && (_jsx(Text, { style: { ...pdfPartyDetail, marginBottom: 2 }, children: yourCountry })), yourTaxId && _jsxs(Text, { style: pdfPartyDetail, children: ["PIN: ", yourTaxId] })] })] })] }), _jsxs(View, { style: {
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    paddingLeft: 40,
                    paddingRight: 40,
                    paddingTop: 4,
                    paddingBottom: 2,
                }, children: [_jsx(View, { style: {
                            flex: 1,
                            borderTopWidth: 1,
                            borderTopStyle: "dashed",
                            borderTopColor: "#d1d5db",
                        } }), _jsx(Text, { style: {
                            ...pdfPartyEmphasis,
                            paddingLeft: 16,
                            paddingRight: 16,
                            textTransform: "uppercase",
                        }, children: documentTitle }), _jsx(View, { style: {
                            flex: 1,
                            borderTopWidth: 1,
                            borderTopStyle: "dashed",
                            borderTopColor: "#d1d5db",
                        } })] })] }));
};
