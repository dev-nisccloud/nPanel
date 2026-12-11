import { type SendChannel } from "./ai-action-rules";
export type StartDispatchResult = {
    ok: true;
    status: string;
    /** False when the campaign had already been started; nothing new was enqueued. */
    started: boolean;
    qstashMessageId?: string;
    /** Subscription or allowance problems that did not block the send (warn mode only). */
    warnings?: Array<{
        code: string;
        message: string;
    }>;
};
/**
 * The one place a campaign moves from DRAFT/SCHEDULED to sending. Every path (manual Send,
 * approved "Send now", API keys) comes through here.
 *
 * Inside one transaction it takes a per-team lock (so concurrent sends cannot overspend the
 * allowance), locks the campaign row, applies the organisation policy, sender, allowance and
 * recipient checks, and claims the campaign with a conditional update. A second call for the
 * same campaign returns its current status without enqueuing again. If the queue rejects the
 * job, the campaign returns to its previous status.
 */
export declare function startNiscCampaignDispatch(params: {
    campaignId: string;
    immediate: boolean;
    channel: SendChannel;
    /** Required for channel "approved_action": the scope hash that was approved. */
    approvedScopeHash?: string | null;
}): Promise<StartDispatchResult>;
