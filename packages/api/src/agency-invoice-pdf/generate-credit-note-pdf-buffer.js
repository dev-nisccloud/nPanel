import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import { Document, renderToBuffer } from "@react-pdf/renderer";
import { AgencyInvoicePdfPage } from "./agency-invoice-pdf-page";
import { buildCreditNotePdfDetails } from "./build-credit-note-pdf-details";
import { registerAgencyInvoicePdfFonts } from "./register-fonts";
async function getQrCodeDataUrl(qrCodeValue) {
    try {
        const QRCodeUtil = await import("qrcode");
        return await QRCodeUtil.toDataURL(qrCodeValue, { width: 96, margin: 1 });
    }
    catch {
        return undefined;
    }
}
export async function generateAgencyCreditNotePdfBuffer(creditNote) {
    await registerAgencyInvoicePdfFonts();
    const pdfData = buildCreditNotePdfDetails(creditNote);
    const etimsUrl = pdfData.etimsFiscal?.verificationUrl ?? pdfData.paymentDetails.etimsVerificationUrl;
    const qrCodeDataUrl = etimsUrl ? await getQrCodeDataUrl(etimsUrl) : undefined;
    const doc = (_jsx(Document, { children: _jsx(AgencyInvoicePdfPage, { ...pdfData, qrCodeDataUrl: qrCodeDataUrl }) }));
    return await renderToBuffer(doc);
}
