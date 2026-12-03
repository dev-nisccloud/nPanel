export type LocalHostingOperationalAction = "suspend" | "unsuspend";
/**
 * After Plesk webspace suspend/unsuspend succeeds, mirror status onto local rows.
 * Missing local rows are ignored so Plesk-only webspaces still succeed.
 */
export declare function syncLocalHostingStatusAfterPlesk(params: {
    pleskSubscriptionId: number;
    pleskStatus: number;
    action: LocalHostingOperationalAction;
    userId?: string | null;
}): Promise<{
    niscSubscriptionId: string | null;
    hostingSubscriptionId: string | null;
}>;
