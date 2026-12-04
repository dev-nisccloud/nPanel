import { aiAction } from "@npanel/db/schema";
import { type AiActionStatus } from "./ai-action-rules";
import { type DbExecutor } from "./outreach-send-guard";
export type AiActionRow = typeof aiAction.$inferSelect;
export type Actor = {
    kind: "user";
    userId: string;
} | {
    kind: "staff";
    userId: string;
} | {
    kind: "system";
} | {
    kind: "worker";
};
export declare class AiActionError extends Error {
    readonly code: "NOT_FOUND" | "CONFLICT" | "FORBIDDEN" | "BAD_REQUEST" | "PRECONDITION_FAILED";
    constructor(code: "NOT_FOUND" | "CONFLICT" | "FORBIDDEN" | "BAD_REQUEST" | "PRECONDITION_FAILED", message: string);
}
/**
 * Moves an action from one of `from` to `to` if it is still there. Returns the updated row, or
 * null when another request changed it first.
 */
export declare function transition(params: {
    id: string;
    from: readonly AiActionStatus[];
    to: AiActionStatus;
    actor: Actor;
    patch?: Partial<typeof aiAction.$inferInsert>;
    note?: string | null;
    data?: unknown;
    executor?: DbExecutor;
}): Promise<AiActionRow | null>;
export declare function loadAction(id: string): Promise<AiActionRow>;
export declare function expireDueActions(teamId: string): Promise<void>;
export declare function proposeCampaignSend(params: {
    teamId: string;
    campaignId: string;
    actor: {
        kind: "user";
        userId: string;
    };
    /** "zepo": Zepo proposed it in the user's chat; the user is still the requester. */
    requestedVia: "user" | "api_key" | "zepo";
    idempotencyKey?: string | null;
}): Promise<AiActionRow>;
export declare function approveAction(params: {
    id: string;
    approverId: string;
    asStaff?: boolean;
}): Promise<AiActionRow>;
export declare function rejectAction(params: {
    id: string;
    userId: string;
    reason?: string | null;
    asStaff?: boolean;
}): Promise<{
    id: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date | null;
    verification: unknown;
    teamId: string;
    title: string;
    summary: string | null;
    result: unknown;
    completedAt: Date | null;
    approvedAt: Date | null;
    failureReason: string | null;
    payload: unknown;
    lastVerifiedAt: Date | null;
    actionType: string;
    subjectType: string | null;
    subjectId: string | null;
    requestedById: string | null;
    requestedVia: string;
    approvedById: string | null;
    executedById: string | null;
    cancelledById: string | null;
    idempotencyKey: string | null;
    scopeHash: string | null;
    scopeSnapshot: unknown;
    estimatedUnits: number;
    costUnit: string;
    creditCost: number;
    providerRefs: unknown;
    actualUnits: number | null;
    workflowRunId: string | null;
    rollbackStatus: string | null;
    queuedAt: Date | null;
    executedAt: Date | null;
    cancelledAt: Date | null;
}>;
/** Withdraws a request. A queued scheduled campaign is cancelled with it; sending cannot be stopped here. */
export declare function cancelAction(params: {
    id: string;
    userId: string;
    reason?: string | null;
    asStaff?: boolean;
}): Promise<{
    id: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date | null;
    verification: unknown;
    teamId: string;
    title: string;
    summary: string | null;
    result: unknown;
    completedAt: Date | null;
    approvedAt: Date | null;
    failureReason: string | null;
    payload: unknown;
    lastVerifiedAt: Date | null;
    actionType: string;
    subjectType: string | null;
    subjectId: string | null;
    requestedById: string | null;
    requestedVia: string;
    approvedById: string | null;
    executedById: string | null;
    cancelledById: string | null;
    idempotencyKey: string | null;
    scopeHash: string | null;
    scopeSnapshot: unknown;
    estimatedUnits: number;
    costUnit: string;
    creditCost: number;
    providerRefs: unknown;
    actualUnits: number | null;
    workflowRunId: string | null;
    rollbackStatus: string | null;
    queuedAt: Date | null;
    executedAt: Date | null;
    cancelledAt: Date | null;
}>;
export declare function executeAction(params: {
    id: string;
    executorId: string;
    sendNow: boolean;
    asStaff?: boolean;
}): Promise<{
    id: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date | null;
    verification: unknown;
    teamId: string;
    title: string;
    summary: string | null;
    result: unknown;
    completedAt: Date | null;
    approvedAt: Date | null;
    failureReason: string | null;
    payload: unknown;
    lastVerifiedAt: Date | null;
    actionType: string;
    subjectType: string | null;
    subjectId: string | null;
    requestedById: string | null;
    requestedVia: string;
    approvedById: string | null;
    executedById: string | null;
    cancelledById: string | null;
    idempotencyKey: string | null;
    scopeHash: string | null;
    scopeSnapshot: unknown;
    estimatedUnits: number;
    costUnit: string;
    creditCost: number;
    providerRefs: unknown;
    actualUnits: number | null;
    workflowRunId: string | null;
    rollbackStatus: string | null;
    queuedAt: Date | null;
    executedAt: Date | null;
    cancelledAt: Date | null;
}>;
/** Reads the campaign's recorded delivery back into the action. Never marks success without SES evidence. */
export declare function syncOutreachAction(row: AiActionRow): Promise<AiActionRow | null>;
export declare function syncOutreachActionsForCampaign(campaignId: string, _actor: Actor | null): Promise<void>;
/**
 * Worker gate, checked at the start of every dispatcher run. Suspended organisations stop
 * sending; organisations that require approval only send while an approved request still matches
 * the campaign.
 */
export declare function authorizeDispatchRun(campaignId: string): Promise<{
    allowed: true;
} | {
    allowed: false;
    code: string;
    message: string;
}>;
