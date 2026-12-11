/**
 * Detect a rejected domain-transfer authorization code and decide which
 * order items must receive a new code before a retry is queued.
 */
export declare function isInvalidTransferAuthCodeError(message: string | null | undefined): boolean;
export declare function isDomainTransferOrderItem(item: {
    description?: string | null;
    metadata?: unknown;
    serviceType?: string | null;
    product?: {
        serviceType?: string | null;
    } | null;
}): boolean;
export declare function transferItemNeedsNewAuthCode(item: {
    status: string;
    description?: string | null;
    metadata?: unknown;
    provisioningError?: string | null;
    serviceType?: string | null;
    product?: {
        serviceType?: string | null;
    } | null;
}, orderFailureReason: string | null | undefined): boolean;
