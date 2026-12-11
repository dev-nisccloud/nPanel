import type { CreditNoteDetail } from "../routers/invoicing/schemas";
import type { YourDetails, CompanyDetails, InvoiceItemDetails, PaymentDetails, InvoiceTerms } from "./types";
import type { EtimsFiscalFields } from "../lib/etims-fiscal-fields";
export declare function buildCreditNotePdfDetails(creditNote: CreditNoteDetail): {
    yourDetails: YourDetails;
    companyDetails: CompanyDetails;
    invoiceDetails: InvoiceItemDetails;
    paymentDetails: PaymentDetails;
    invoiceTerms: InvoiceTerms;
    etimsFiscal: EtimsFiscalFields | null;
    documentTitle: string;
};
