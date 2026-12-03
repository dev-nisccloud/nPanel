/** Action types that have a real execution and verification handler. */
export declare const AI_ACTION_TYPES: readonly ["outreach.campaign.send"];
export type AiActionType = (typeof AI_ACTION_TYPES)[number];
export declare const AI_ACTION_STATUSES: readonly ["proposed", "awaiting_approval", "approved", "queued", "executing", "succeeded", "failed", "requires_reconciliation", "rejected", "cancelled", "expired"];
export type AiActionStatus = (typeof AI_ACTION_STATUSES)[number];
/** Statuses that block a second request for the same subject. */
export declare const AI_ACTION_OPEN_STATUSES: readonly AiActionStatus[];
/** Statuses where provider work may be in progress and the outcome must be read back. */
export declare const AI_ACTION_IN_FLIGHT_STATUSES: readonly AiActionStatus[];
export declare function isAiActionType(value: string): value is AiActionType;
export declare function isAiActionStatus(value: string): value is AiActionStatus;
export declare function canTransitionAiAction(from: string, to: string): boolean;
export declare function isTerminalAiActionStatus(status: string): boolean;
export declare const AI_POLICY_MODES: readonly ["manual", "approval", "separation_of_duties", "autopilot", "suspended"];
export type AiPolicyMode = (typeof AI_POLICY_MODES)[number];
/** Modes an organisation may choose today. Autopilot has no delegated executor yet. */
export declare const AI_POLICY_SELECTABLE_MODES: readonly AiPolicyMode[];
/**
 * No policy row keeps today's behaviour (manual self-service sending).
 * An unrecognised stored value fails closed to suspended.
 */
export declare function parsePolicyMode(value: string | null | undefined): AiPolicyMode;
/** Autopilot is not operational, so it is enforced as approval required. */
export declare function effectivePolicyMode(mode: AiPolicyMode): Exclude<AiPolicyMode, "autopilot">;
export declare function policyRequiresApproval(mode: AiPolicyMode): boolean;
export type SendChannel = "manual" | "approved_action" | "worker";
export type Decision = {
    allowed: true;
} | {
    allowed: false;
    code: string;
    message: string;
};
/**
 * One decision for every send path. Callers still check permissions, scope and limits;
 * this only answers whether the organisation's policy lets this path send at all.
 */
export declare function decideCampaignSend(params: {
    mode: AiPolicyMode;
    channel: SendChannel;
    /** Worker only: an approved request still matches the campaign. */
    hasValidApproval?: boolean;
}): Decision;
export declare function decideApproval(params: {
    mode: AiPolicyMode;
    requesterId: string;
    approverId: string;
    campaignCreatorId?: string | null;
}): Decision;
export type CampaignSendScope = {
    campaignId: string;
    teamId: string;
    subject: string;
    fromEmail: string;
    fromName: string | null;
    replyTo: string | null;
    domainId: string | null;
    contentDigest: string;
    scheduledAt: string | null;
    recipientCount: number;
    recipientsDigest: string;
};
export declare function sha256(value: string): string;
/** Stable hash of everything an approver agreed to. Any material change gives a new hash. */
export declare function scopeHash(scope: CampaignSendScope): string;
export declare function contentDigest(html: string | null, text: string | null): string;
export declare const DEFAULT_APPROVAL_TTL_HOURS = 72;
export declare const MAX_APPROVAL_TTL_HOURS: number;
export declare function approvalExpiry(now: Date, ttlHours: number | null | undefined): Date;
export declare function isExpired(expiresAt: Date | null | undefined, now: Date): boolean;
/**
 * Daily cap counts requests created today (UTC) that were not rejected, cancelled or expired,
 * so withdrawn requests give their slot back but failed sends do not.
 */
export declare const DAILY_CAP_EXCLUDED_STATUSES: readonly AiActionStatus[];
export declare function checkDailyCap(countToday: number, maxPerDay: number | null | undefined): Decision;
export declare function checkRecipientCap(recipients: number, maxRecipients: number | null | undefined): Decision;
export type AllowanceEnforcement = "warn" | "enforce";
/**
 * Rollout switch for the subscription and allowance checks (NISC_EM_ALLOWANCE_ENFORCEMENT).
 * Unset or "warn": the send goes ahead and the overage is reported. "enforce": the send is
 * refused. Any other value is treated as "enforce" so a typo cannot switch billing checks off.
 */
export declare function allowanceEnforcementMode(value: string | undefined): AllowanceEnforcement;
/**
 * Monthly sending allowance. `used` is mail SES accepted this period; `inFlight` is mail already
 * committed to other campaigns that are sending or scheduled. A null limit means no allowance row.
 */
export declare function checkSendingAllowance(params: {
    limit: number | null;
    used: number;
    inFlight: number;
    requested: number;
}): Decision;
export type CampaignDeliveryCounts = {
    queued: number;
    sending: number;
    sent: number;
    failed: number;
    uncertain: number;
    suppressed: number;
};
export type OutreachOutcome = {
    status: AiActionStatus;
    reason: string | null;
};
/** Reads the campaign's recorded outcome into an action status. Success needs SES evidence. */
export declare function outreachOutcome(campaignStatus: string, counts: CampaignDeliveryCounts): OutreachOutcome;
