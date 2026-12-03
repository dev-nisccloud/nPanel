import type { YourDetails, CompanyDetails, InvoiceItemDetails, InvoiceTerms } from "../types";
export declare const PdfDetails: ({ yourDetails, companyDetails, invoiceDetails, invoiceTerms, documentTitle, }: {
    yourDetails: YourDetails;
    companyDetails: CompanyDetails;
    invoiceDetails: InvoiceItemDetails;
    invoiceTerms: InvoiceTerms;
    documentTitle?: string;
}) => import("react").JSX.Element;
