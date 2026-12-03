import type { TeamBillingSettings } from "../schemas/team-billing";
import { isTeamBillingComplete } from "../schemas/team-billing";
import type { NiscOrderForInvoice } from "../schemas/nisc-order-invoice";
export declare const NISC_INVOICE_FROM_DETAILS: {
    name: string;
    email: string;
    address: string;
    city: string;
    country: string;
    taxId: string;
    logoUrl: string;
};
export declare const NISC_INVOICE_BANK_PAYMENT_DETAILS: {
    paymentMethod: string;
    method: string;
    bankName: string;
    branchName: string;
    branchCode: string;
    accountNumber: string;
    accountName: string;
    swiftCode: string;
};
export declare function paymentDetailsForPaidOrder(gateway: string | null | undefined): {
    paymentMethod: string;
    method: string;
} | {
    paymentMethod: string;
    method: string;
    bankName: string;
    branchName: string;
    branchCode: string;
    accountNumber: string;
    accountName: string;
    swiftCode: string;
};
export { isTeamBillingComplete };
export declare function createInvoiceForNiscOrder(_prisma: unknown, order: NiscOrderForInvoice, billing: TeamBillingSettings, createdBy: string, options?: {
    paymentGateway?: string | null;
}): Promise<{
    invoiceId: string;
    invoiceNumber: string;
} | null>;
