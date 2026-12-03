import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { View } from "@react-pdf/renderer";
import { EtimsFiscalFooterPdf } from "./etims-fiscal-footer-pdf";
import { FixedPaymentDetailsPdf } from "./fixed-payment-details-pdf";
/** Payment details and SCU/TIS information, repeated at the bottom of every page. */
export function InvoicePageFooter({ fields, qrCodeDataUrl, paymentDetails }) {
    return (_jsxs(View, { fixed: true, style: {
            position: "absolute",
            bottom: 16,
            left: 40,
            right: 40,
        }, children: [_jsx(FixedPaymentDetailsPdf, { paymentDetails: paymentDetails }), _jsx(EtimsFiscalFooterPdf, { fields: fields, qrCodeDataUrl: qrCodeDataUrl, positioned: false })] }));
}
