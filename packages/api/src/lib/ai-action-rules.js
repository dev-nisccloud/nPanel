/**
 * Pure rules for the AI action framework: lifecycle, organisation policy, approval scope,
 * limits and outcome verification. No database access here, so every rule is unit tested.
 */
import { createHash } from "node:crypto";
/** Action types that have a real execution and verification handler. */
export const AI_ACTION_TYPES = ["outreach.campaign.send"];
export const AI_ACTION_STATUSES = [
    "proposed",
    "awaiting_approval",
    "approved",
    "queued",
    "executing",
    "succeeded",
    "failed",
    "requires_reconciliation",
    "rejected",
    "cancelled",
    "expired",
];
const TRANSITIONS = {
    proposed: ["awaiting_approval", "cancelled"],
    awaiting_approval: ["approved", "rejected", "cancelled", "expired"],
    approved: ["queued", "failed", "cancelled", "expired"],
    queued: ["executing", "succeeded", "failed", "requires_reconciliation", "cancelled"],
    executing: ["succeeded", "failed", "requires_reconciliation"],
    requires_reconciliation: ["succeeded", "failed"],
    succeeded: [],
    failed: [],
    rejected: [],
    cancelled: [],
    expired: [],
};
/** Statuses that block a second request for the same subject. */
export const AI_ACTION_OPEN_STATUSES = [
    "proposed",
    "awaiting_approval",
    "approved",
    "queued",
    "executing",
    "requires_reconciliation",
];
/** Statuses where provider work may be in progress and the outcome must be read back. */
export const AI_ACTION_IN_FLIGHT_STATUSES = [
    "queued",
    "executing",
    "requires_reconciliation",
];
export function isAiActionType(value) {
    return AI_ACTION_TYPES.includes(value);
}
export function isAiActionStatus(value) {
    return AI_ACTION_STATUSES.includes(value);
}
export function canTransitionAiAction(from, to) {
    if (!isAiActionStatus(from) || !isAiActionStatus(to))
        return false;
    return TRANSITIONS[from].includes(to);
}
export function isTerminalAiActionStatus(status) {
    return isAiActionStatus(status) && TRANSITIONS[status].length === 0;
}
// -----------------------------------------------------------------------------
// Organisation policy
// -----------------------------------------------------------------------------
export const AI_POLICY_MODES = [
    "manual",
    "approval",
    "separation_of_duties",
    "autopilot",
    "suspended",
];
/** Modes an organisation may choose today. Autopilot has no delegated executor yet. */
export const AI_POLICY_SELECTABLE_MODES = [
    "manual",
    "approval",
    "separation_of_duties",
    "suspended",
];
/**
 * No policy row keeps today's behaviour (manual self-service sending).
 * An unrecognised stored value fails closed to suspended.
 */
export function parsePolicyMode(value) {
    if (value == null)
        return "manual";
    return AI_POLICY_MODES.includes(value) ? value : "suspended";
}
/** Autopilot is not operational, so it is enforced as approval required. */
export function effectivePolicyMode(mode) {
    return mode === "autopilot" ? "approval" : mode;
}
export function policyRequiresApproval(mode) {
    const m = effectivePolicyMode(mode);
    return m === "approval" || m === "separation_of_duties";
}
/**
 * One decision for every send path. Callers still check permissions, scope and limits;
 * this only answers whether the organisation's policy lets this path send at all.
 */
export function decideCampaignSend(params) {
    const mode = effectivePolicyMode(params.mode);
    if (mode === "suspended") {
        return {
            allowed: false,
            code: "POLICY_SUSPENDED",
            message: "Sending is suspended for this organization.",
        };
    }
    if (mode === "manual")
        return { allowed: true };
    if (params.channel === "manual") {
        return {
            allowed: false,
            code: "APPROVAL_REQUIRED",
            message: "This organization requires approval before a campaign is sent. Request approval instead.",
        };
    }
    if (params.channel === "worker" && !params.hasValidApproval) {
        return {
            allowed: false,
            code: "APPROVAL_MISSING",
            message: "No current approval matches this campaign.",
        };
    }
    return { allowed: true };
}
export function decideApproval(params) {
    const mode = effectivePolicyMode(params.mode);
    if (mode === "suspended") {
        return { allowed: false, code: "POLICY_SUSPENDED", message: "Approvals are suspended for this organization." };
    }
    if (mode === "separation_of_duties") {
        if (params.approverId === params.requesterId || params.approverId === params.campaignCreatorId) {
            return {
                allowed: false,
                code: "SEPARATION_OF_DUTIES",
                message: "Someone other than the requester or campaign creator must approve this.",
            };
        }
    }
    return { allowed: true };
}
function canonicalJson(value) {
    if (value === null || typeof value !== "object")
        return JSON.stringify(value);
    if (Array.isArray(value))
        return `[${value.map(canonicalJson).join(",")}]`;
    const entries = Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}
export function sha256(value) {
    return createHash("sha256").update(value).digest("hex");
}
/** Stable hash of everything an approver agreed to. Any material change gives a new hash. */
export function scopeHash(scope) {
    return sha256(canonicalJson(scope));
}
export function contentDigest(html, text) {
    return sha256(canonicalJson({ html: html ?? null, text: text ?? null }));
}
export const DEFAULT_APPROVAL_TTL_HOURS = 72;
export const MAX_APPROVAL_TTL_HOURS = 24 * 14;
export function approvalExpiry(now, ttlHours) {
    const hours = Math.min(Math.max(1, Math.floor(ttlHours ?? DEFAULT_APPROVAL_TTL_HOURS)), MAX_APPROVAL_TTL_HOURS);
    return new Date(now.getTime() + hours * 3_600_000);
}
export function isExpired(expiresAt, now) {
    return expiresAt != null && expiresAt.getTime() <= now.getTime();
}
// -----------------------------------------------------------------------------
// Limits
// -----------------------------------------------------------------------------
/**
 * Daily cap counts requests created today (UTC) that were not rejected, cancelled or expired,
 * so withdrawn requests give their slot back but failed sends do not.
 */
export const DAILY_CAP_EXCLUDED_STATUSES = ["rejected", "cancelled", "expired"];
export function checkDailyCap(countToday, maxPerDay) {
    if (maxPerDay == null)
        return { allowed: true };
    if (countToday >= maxPerDay) {
        return {
            allowed: false,
            code: "DAILY_CAP",
            message: `This organization allows ${maxPerDay} campaign send requests a day.`,
        };
    }
    return { allowed: true };
}
export function checkRecipientCap(recipients, maxRecipients) {
    if (maxRecipients == null)
        return { allowed: true };
    if (recipients > maxRecipients) {
        return {
            allowed: false,
            code: "RECIPIENT_CAP",
            message: `This campaign has ${recipients} recipients. The organization limit per send is ${maxRecipients}.`,
        };
    }
    return { allowed: true };
}
/**
 * Rollout switch for the subscription and allowance checks (NISC_EM_ALLOWANCE_ENFORCEMENT).
 * Unset or "warn": the send goes ahead and the overage is reported. "enforce": the send is
 * refused. Any other value is treated as "enforce" so a typo cannot switch billing checks off.
 */
export function allowanceEnforcementMode(value) {
    const v = (value ?? "").trim().toLowerCase();
    if (v === "" || v === "warn")
        return "warn";
    return "enforce";
}
/**
 * Monthly sending allowance. `used` is mail SES accepted this period; `inFlight` is mail already
 * committed to other campaigns that are sending or scheduled. A null limit means no allowance row.
 */
export function checkSendingAllowance(params) {
    if (params.limit == null)
        return { allowed: true };
    const remaining = params.limit - params.used - params.inFlight;
    if (params.requested > remaining) {
        return {
            allowed: false,
            code: "ALLOWANCE_EXCEEDED",
            message: `This send needs ${params.requested} emails but ${Math.max(0, remaining)} remain in this month's allowance.`,
        };
    }
    return { allowed: true };
}
/** Reads the campaign's recorded outcome into an action status. Success needs SES evidence. */
export function outreachOutcome(campaignStatus, counts) {
    if (campaignStatus === "CANCELLED") {
        return { status: counts.sent > 0 ? "failed" : "cancelled", reason: "The campaign was cancelled." };
    }
    const started = counts.sending + counts.sent + counts.failed + counts.uncertain + counts.suppressed > 0;
    if (!started && counts.queued > 0) {
        return { status: "queued", reason: null };
    }
    if (counts.queued > 0 || counts.sending > 0) {
        return { status: "executing", reason: null };
    }
    if (counts.uncertain > 0) {
        return {
            status: "requires_reconciliation",
            reason: `${counts.uncertain} emails may or may not have been accepted by the provider.`,
        };
    }
    if (counts.failed > 0) {
        return {
            status: "failed",
            reason: counts.sent > 0
                ? `${counts.failed} of ${counts.sent + counts.failed} emails failed.`
                : "No emails were accepted by the provider.",
        };
    }
    if (counts.sent > 0)
        return { status: "succeeded", reason: null };
    if (counts.suppressed > 0) {
        return { status: "failed", reason: "Every recipient was suppressed or unsubscribed." };
    }
    return { status: "failed", reason: "The campaign had no recipients." };
}
