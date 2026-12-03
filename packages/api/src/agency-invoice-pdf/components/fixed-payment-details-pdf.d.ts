import React from "react";
import type { PaymentDetails } from "../types";
/** Company settlement details printed on every invoice page when an invoice has none of its own. */
export declare const INVOICE_PDF_PAYMENT_DEFAULTS: {
    readonly bankName: "Absa Bank Plc";
    readonly accountNumber: "2052676528";
    readonly accountName: "Nisc Cloud Limited";
    readonly branchName: "Hurlingham";
    readonly branchCode: "045";
    readonly swiftCode: "BARCKENX";
    readonly mpesaPaybillNumber: "303030";
    readonly mpesaAccountNumber: "2052676528";
};
/** Bank and M-Pesa, side by side. Always printed; missing fields fall back to the company defaults. */
export declare function FixedPaymentDetailsPdf({ paymentDetails }: {
    paymentDetails?: PaymentDetails;
}): React.JSX.Element;
