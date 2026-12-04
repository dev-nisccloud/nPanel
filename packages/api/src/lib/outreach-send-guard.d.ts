import { db } from "@npanel/db";
import { type AiPolicyMode, type CampaignSendScope } from "./ai-action-rules";
export declare const OUTREACH_SEND_ACTION = "outreach.campaign.send";
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type DbExecutor = typeof db | Tx;
export declare class SendBlockedError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
export type ActionPolicy = {
    mode: AiPolicyMode;
    maxPerDay: number | null;
    maxRecipientsPerAction: number | null;
    approvalTtlHours: number | null;
    stored: boolean;
};
export declare function loadActionPolicy(teamId: string | null, actionType: string, executor?: DbExecutor): Promise<ActionPolicy>;
/** Everything an approver agrees to, read from the database as it is now. */
export declare function computeCampaignScope(campaignId: string, executor?: DbExecutor): Promise<{
    scope: CampaignSendScope;
    hash: string;
} | null>;
/** The From address must belong to a verified sending domain. */
export declare function assertSenderVerified(campaign: {
    teamId: string | null;
    domainId: string | null;
    fromEmail: string;
}, executor?: DbExecutor): Promise<void>;
export type SendingAllowance = {
    limit: number | null;
    used: number;
    inFlight: number;
    periodStart: Date;
    subscriptionActive: boolean;
};
/**
 * Monthly email allowance for a team. `used` counts mail handed to SES this billing period
 * (including uncertain rows); `inFlight` counts unsent rows on other campaigns that are sending or
 * scheduled. Failed, suppressed and cancelled rows are not charged.
 */
export declare function getSendingAllowance(teamId: string, excludeCampaignId: string | null, executor?: DbExecutor): Promise<SendingAllowance>;
/** Unsent recipient rows for a campaign: what starting it would consume. */
export declare function countPendingRecipients(campaignId: string, executor?: DbExecutor): Promise<number>;
/** The approved request, if any, whose scope still matches the campaign. */
export declare function findMatchingApproval(campaignId: string, currentHash: string, executor?: DbExecutor): Promise<{
    id: string;
    status: string;
} | null>;
export {};
