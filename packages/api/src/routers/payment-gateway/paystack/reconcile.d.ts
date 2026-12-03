export declare function reconcilePaystackPayment(reference: string): Promise<{
    status: "PENDING" | "SUCCESS" | "FAILED" | "REJECTED";
    transactionId?: string;
}>;
