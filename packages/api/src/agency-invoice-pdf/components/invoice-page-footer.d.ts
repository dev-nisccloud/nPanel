import React from "react";
import type { EtimsFiscalFields, PaymentDetails } from "../types";
type InvoicePageFooterProps = {
    fields: EtimsFiscalFields;
    qrCodeDataUrl?: string;
    paymentDetails?: PaymentDetails;
};
/** Payment details and SCU/TIS information, repeated at the bottom of every page. */
export declare function InvoicePageFooter({ fields, qrCodeDataUrl, paymentDetails }: InvoicePageFooterProps): React.JSX.Element;
export {};
