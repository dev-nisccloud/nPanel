/**
 * Claim a webhook/event id exactly once in Postgres. The unique constraint is
 * the durable authority across restarts and concurrent server instances.
 */
export declare function claimWebhookEvent(namespace: string, eventId: string, _ttlSec?: number): Promise<boolean>;
