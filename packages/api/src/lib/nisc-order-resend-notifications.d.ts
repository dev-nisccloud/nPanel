export declare const NISC_RESEND_KINDS: readonly ["payment_receipt", "order_received", "invoice", "order_confirmation"];
export type NiscResendKind = (typeof NISC_RESEND_KINDS)[number];
export type NiscResendResult = {
    kind: NiscResendKind;
    sent: boolean;
    message: string;
};
export declare function getNiscOrderNotificationDraft(niscOrderId: string): Promise<{
    to: string;
    name: string;
    hasPayment: boolean;
    invoiceNumber: string | null;
    kraStatus: string | null;
    kraSynced: boolean;
    kraBlocksSend: boolean;
}>;
export declare function resendNiscOrderNotifications(params: {
    niscOrderId: string;
    kinds: NiscResendKind[];
    to: string;
    cc: string[];
    bcc: string[];
    sendInvoiceAnyway: boolean;
    customerName?: string;
}): Promise<NiscResendResult[]>;
