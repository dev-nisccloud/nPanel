/**
 * Lifecycle for AI actions. Every status change goes through `transition`, which updates the row
 * only if it is still in an expected status and appends an ai_action_event in the same
 * transaction. Authorization (who may call these) is checked by the router before calling in;
 * these functions re-check organisation policy, scope and expiry themselves.
 */
import { randomUUID } from "node:crypto";
import { and, eq, gte, inArray, lte, notInArray, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { aiAction, aiActionEvent, niscEmCampaign } from "@npanel/db/schema";
import {
  AI_ACTION_IN_FLIGHT_STATUSES,
  approvalExpiry,
  canTransitionAiAction,
  checkDailyCap,
  checkRecipientCap,
  DAILY_CAP_EXCLUDED_STATUSES,
  decideApproval,
  decideCampaignSend,
  effectivePolicyMode,
  isExpired,
  outreachOutcome,
  type AiActionStatus,
  type CampaignDeliveryCounts,
} from "./ai-action-rules";
import { getOperationalAction } from "./ai-action-registry";
import { startNiscCampaignDispatch } from "./nisc-em-start-dispatch";
import {
  computeCampaignScope,
  findMatchingApproval,
  loadActionPolicy,
  OUTREACH_SEND_ACTION,
  SendBlockedError,
  type DbExecutor,
} from "./outreach-send-guard";

export type AiActionRow = typeof aiAction.$inferSelect;
export type Actor = { kind: "user"; userId: string } | { kind: "staff"; userId: string } | { kind: "system" } | { kind: "worker" };

/** Nisc staff acting on a customer's action are recorded as staff, not as a team member. */
function person(userId: string, asStaff?: boolean): Actor {
  return asStaff ? { kind: "staff", userId } : { kind: "user", userId };
}

export class AiActionError extends Error {
  constructor(
    readonly code: "NOT_FOUND" | "CONFLICT" | "FORBIDDEN" | "BAD_REQUEST" | "PRECONDITION_FAILED",
    message: string,
  ) {
    super(message);
    this.name = "AiActionError";
  }
}

/** drizzle wraps driver errors; the Postgres code is on the error or one of its causes. */
function isUniqueViolation(err: unknown): boolean {
  for (let e = err as { code?: string; cause?: unknown } | undefined, i = 0; e && i < 5; e = e.cause as typeof e, i++) {
    if (e.code === "23505") return true;
  }
  return false;
}

function actorId(actor: Actor): string | null {
  return actor.kind === "user" || actor.kind === "staff" ? actor.userId : null;
}

/**
 * Moves an action from one of `from` to `to` if it is still there. Returns the updated row, or
 * null when another request changed it first.
 */
export async function transition(params: {
  id: string;
  from: readonly AiActionStatus[];
  to: AiActionStatus;
  actor: Actor;
  patch?: Partial<typeof aiAction.$inferInsert>;
  note?: string | null;
  data?: unknown;
  executor?: DbExecutor;
}): Promise<AiActionRow | null> {
  const allowedFrom = params.from.filter((f) => canTransitionAiAction(f, params.to));
  if (allowedFrom.length === 0) {
    throw new Error(`No valid transition to ${params.to} from ${params.from.join(", ")}`);
  }
  const run = async (tx: DbExecutor) => {
    const now = new Date();
    const [before] = await tx
      .select({ status: aiAction.status })
      .from(aiAction)
      .where(eq(aiAction.id, params.id))
      .limit(1);
    const [row] = await tx
      .update(aiAction)
      .set({ ...params.patch, status: params.to, updatedAt: now })
      .where(and(eq(aiAction.id, params.id), inArray(aiAction.status, [...allowedFrom])))
      .returning();
    if (!row) return null;
    await tx.insert(aiActionEvent).values({
      id: randomUUID(),
      actionId: row.id,
      teamId: row.teamId,
      actorId: actorId(params.actor),
      actorKind: params.actor.kind,
      fromStatus: before?.status ?? null,
      toStatus: params.to,
      note: params.note ?? null,
      data: (params.data ?? null) as never,
      createdAt: now,
    });
    return row;
  };
  return params.executor ? run(params.executor) : db.transaction((tx) => run(tx));
}

export async function loadAction(id: string): Promise<AiActionRow> {
  const [row] = await db.select().from(aiAction).where(eq(aiAction.id, id)).limit(1);
  if (!row) throw new AiActionError("NOT_FOUND", "Action not found.");
  return row;
}

/** Expired requests are closed whenever someone looks at or acts on them. */
async function expireIfDue(row: AiActionRow): Promise<AiActionRow> {
  if ((row.status === "awaiting_approval" || row.status === "approved") && isExpired(row.expiresAt, new Date())) {
    const expired = await transition({
      id: row.id,
      from: [row.status],
      to: "expired",
      actor: { kind: "system" },
      patch: { completedAt: new Date(), failureReason: "The approval window ended." },
      note: "Approval window ended",
    });
    return expired ?? (await loadAction(row.id));
  }
  return row;
}

export async function expireDueActions(teamId: string): Promise<void> {
  const due = await db
    .select()
    .from(aiAction)
    .where(
      and(
        eq(aiAction.teamId, teamId),
        inArray(aiAction.status, ["awaiting_approval", "approved"]),
        lte(aiAction.expiresAt, new Date()),
      ),
    );
  for (const row of due) await expireIfDue(row);
}

// -----------------------------------------------------------------------------
// Propose
// -----------------------------------------------------------------------------

export async function proposeCampaignSend(params: {
  teamId: string;
  campaignId: string;
  actor: { kind: "user"; userId: string };
  /** "zepo": Zepo proposed it in the user's chat; the user is still the requester. */
  requestedVia: "user" | "api_key" | "zepo";
  idempotencyKey?: string | null;
}): Promise<AiActionRow> {
  const def = getOperationalAction(OUTREACH_SEND_ACTION);
  if (!def) throw new AiActionError("BAD_REQUEST", "This action type cannot be requested.");

  if (params.idempotencyKey) {
    const [existing] = await db
      .select()
      .from(aiAction)
      .where(and(eq(aiAction.teamId, params.teamId), eq(aiAction.idempotencyKey, params.idempotencyKey)))
      .limit(1);
    if (existing) {
      if (existing.subjectId !== params.campaignId) {
        throw new AiActionError("CONFLICT", "This request key was already used for another campaign.");
      }
      return existing;
    }
  }

  const [campaign] = await db
    .select({
      id: niscEmCampaign.id,
      teamId: niscEmCampaign.teamId,
      userId: niscEmCampaign.userId,
      name: niscEmCampaign.name,
      subject: niscEmCampaign.subject,
      status: niscEmCampaign.status,
    })
    .from(niscEmCampaign)
    .where(eq(niscEmCampaign.id, params.campaignId))
    .limit(1);
  if (!campaign || campaign.teamId !== params.teamId) {
    throw new AiActionError("NOT_FOUND", "Campaign not found.");
  }
  if (campaign.status !== "DRAFT" && campaign.status !== "SCHEDULED") {
    throw new AiActionError("BAD_REQUEST", "Only a draft or scheduled campaign can be sent for approval.");
  }

  try {
    return await db.transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtext(${`ai_action_cap:${params.teamId}:${OUTREACH_SEND_ACTION}`}))`,
      );
      const policy = await loadActionPolicy(params.teamId, OUTREACH_SEND_ACTION, tx);
      if (effectivePolicyMode(policy.mode) === "suspended") {
        throw new AiActionError("FORBIDDEN", "Sending is suspended for this organization.");
      }

      const dayStart = new Date();
      dayStart.setUTCHours(0, 0, 0, 0);
      const [{ n } = { n: 0 }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(aiAction)
        .where(
          and(
            eq(aiAction.teamId, params.teamId),
            eq(aiAction.actionType, OUTREACH_SEND_ACTION),
            gte(aiAction.createdAt, dayStart),
            notInArray(aiAction.status, [...DAILY_CAP_EXCLUDED_STATUSES]),
          ),
        );
      const cap = checkDailyCap(Number(n), policy.maxPerDay);
      if (!cap.allowed) throw new AiActionError("FORBIDDEN", cap.message);

      const scope = await computeCampaignScope(campaign.id, tx);
      if (!scope) throw new AiActionError("NOT_FOUND", "Campaign not found.");
      const recipients = checkRecipientCap(scope.scope.recipientCount, policy.maxRecipientsPerAction);
      if (!recipients.allowed) throw new AiActionError("FORBIDDEN", recipients.message);
      if (scope.scope.recipientCount === 0) {
        throw new AiActionError("BAD_REQUEST", "This campaign has no recipients.");
      }

      const now = new Date();
      const id = randomUUID();
      const [row] = await tx
        .insert(aiAction)
        .values({
          id,
          teamId: params.teamId,
          actionType: OUTREACH_SEND_ACTION,
          status: "awaiting_approval",
          title: `Send “${campaign.name}”`,
          summary: campaign.subject,
          subjectType: "campaign",
          subjectId: campaign.id,
          payload: { campaignId: campaign.id, campaignCreatorId: campaign.userId },
          requestedById: params.actor.userId,
          requestedVia: params.requestedVia,
          idempotencyKey: params.idempotencyKey ?? null,
          scopeHash: scope.hash,
          scopeSnapshot: scope.scope,
          estimatedUnits: scope.scope.recipientCount,
          costUnit: def.costUnit,
          rollbackStatus: "not_supported",
          expiresAt: approvalExpiry(now, policy.approvalTtlHours),
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      await tx.insert(aiActionEvent).values({
        id: randomUUID(),
        actionId: id,
        teamId: params.teamId,
        actorId: params.actor.userId,
        actorKind: "user",
        fromStatus: null,
        toStatus: "awaiting_approval",
        note: policy.mode === "autopilot" ? "Autopilot is not available; approval is required." : null,
        data: { policyMode: policy.mode, scopeHash: scope.hash, requestedVia: params.requestedVia },
        createdAt: now,
      });
      return row!;
    });
  } catch (err) {
    if (isUniqueViolation(err)) {
      const [open] = await db
        .select()
        .from(aiAction)
        .where(
          and(
            eq(aiAction.subjectId, params.campaignId),
            eq(aiAction.actionType, OUTREACH_SEND_ACTION),
            inArray(aiAction.status, ["proposed", "awaiting_approval", "approved", "queued", "executing", "requires_reconciliation"]),
          ),
        )
        .limit(1);
      if (open && params.idempotencyKey && open.idempotencyKey === params.idempotencyKey) return open;
      throw new AiActionError("CONFLICT", "This campaign already has an open send request.");
    }
    throw err;
  }
}

// -----------------------------------------------------------------------------
// Decide
// -----------------------------------------------------------------------------

export async function approveAction(params: { id: string; approverId: string; asStaff?: boolean }): Promise<AiActionRow> {
  let row = await expireIfDue(await loadAction(params.id));
  if (row.status !== "awaiting_approval") {
    throw new AiActionError("BAD_REQUEST", `This action is ${row.status.replace(/_/g, " ")}, not waiting for approval.`);
  }
  const policy = await loadActionPolicy(row.teamId, row.actionType);
  const payload = (row.payload ?? {}) as { campaignCreatorId?: string };
  const decision = decideApproval({
    mode: policy.mode,
    requesterId: row.requestedById ?? "",
    approverId: params.approverId,
    campaignCreatorId: payload.campaignCreatorId ?? null,
  });
  if (!decision.allowed) throw new AiActionError("FORBIDDEN", decision.message);

  const current = row.subjectId ? await computeCampaignScope(row.subjectId) : null;
  if (!current || current.hash !== row.scopeHash) {
    await transition({
      id: row.id,
      from: ["awaiting_approval"],
      to: "cancelled",
      actor: { kind: "system" },
      patch: { completedAt: new Date(), failureReason: "The campaign changed after this request was made." },
      note: "Scope changed before approval",
      data: { requestedHash: row.scopeHash, currentHash: current?.hash ?? null },
    });
    throw new AiActionError("PRECONDITION_FAILED", "The campaign changed after this request was made. Request approval again.");
  }

  const updated = await transition({
    id: row.id,
    from: ["awaiting_approval"],
    to: "approved",
    actor: person(params.approverId, params.asStaff),
    patch: { approvedById: params.approverId, approvedAt: new Date() },
    data: { policyMode: policy.mode, scopeHash: row.scopeHash },
  });
  if (!updated) throw new AiActionError("CONFLICT", "Someone else acted on this request first.");
  row = updated;
  return row;
}

export async function rejectAction(params: { id: string; userId: string; reason?: string | null; asStaff?: boolean }) {
  const row = await expireIfDue(await loadAction(params.id));
  const updated = await transition({
    id: row.id,
    from: ["awaiting_approval"],
    to: "rejected",
    actor: person(params.userId, params.asStaff),
    patch: { completedAt: new Date(), failureReason: params.reason ?? null },
    note: params.reason ?? null,
  }).catch(() => null);
  if (!updated) throw new AiActionError("BAD_REQUEST", "This action is not waiting for approval.");
  return updated;
}

/** Withdraws a request. A queued scheduled campaign is cancelled with it; sending cannot be stopped here. */
export async function cancelAction(params: { id: string; userId: string; reason?: string | null; asStaff?: boolean }) {
  const row = await expireIfDue(await loadAction(params.id));
  if (row.status === "queued" && row.subjectId) {
    const stopped = await db
      .update(niscEmCampaign)
      .set({ status: "CANCELLED", scheduledAt: null, updatedAt: new Date() })
      .where(and(eq(niscEmCampaign.id, row.subjectId), eq(niscEmCampaign.status, "SCHEDULED")))
      .returning({ id: niscEmCampaign.id });
    if (stopped.length === 0) {
      throw new AiActionError("CONFLICT", "Sending has already started and cannot be cancelled.");
    }
  }
  const updated = await transition({
    id: row.id,
    from: ["proposed", "awaiting_approval", "approved", "queued"],
    to: "cancelled",
    actor: person(params.userId, params.asStaff),
    patch: { cancelledById: params.userId, cancelledAt: new Date(), completedAt: new Date(), failureReason: params.reason ?? null },
    note: params.reason ?? null,
  });
  if (!updated) throw new AiActionError("BAD_REQUEST", "This action can no longer be cancelled.");
  return updated;
}

// -----------------------------------------------------------------------------
// Execute and verify
// -----------------------------------------------------------------------------

export async function executeAction(params: { id: string; executorId: string; sendNow: boolean; asStaff?: boolean }) {
  const row = await expireIfDue(await loadAction(params.id));
  if (row.status !== "approved") {
    if (AI_ACTION_IN_FLIGHT_STATUSES.includes(row.status as AiActionStatus) || row.status === "succeeded") {
      return row;
    }
    throw new AiActionError("BAD_REQUEST", `This action is ${row.status.replace(/_/g, " ")} and cannot run.`);
  }
  if (!getOperationalAction(row.actionType) || !row.subjectId) {
    await transition({
      id: row.id,
      from: ["approved"],
      to: "failed",
      actor: { kind: "system" },
      patch: { completedAt: new Date(), failureReason: "This action type has no executor." },
    });
    throw new AiActionError("BAD_REQUEST", "This action type cannot be run.");
  }

  const claimed = await transition({
    id: row.id,
    from: ["approved"],
    to: "queued",
    actor: person(params.executorId, params.asStaff),
    patch: { executedById: params.executorId, queuedAt: new Date() },
    note: params.sendNow ? "Send now" : "Send as scheduled",
  });
  if (!claimed) return loadAction(row.id);

  try {
    const dispatch = await startNiscCampaignDispatch({
      campaignId: row.subjectId,
      immediate: params.sendNow,
      channel: "approved_action",
      approvedScopeHash: row.scopeHash,
    });
    if (!dispatch.started) {
      await transition({
        id: row.id,
        from: ["queued"],
        to: "failed",
        actor: { kind: "system" },
        patch: {
          completedAt: new Date(),
          failureReason: `The campaign was already ${dispatch.status.toLowerCase()} through another request.`,
          result: dispatch,
        },
      });
      return loadAction(row.id);
    }
    await db
      .update(aiAction)
      .set({ providerRefs: { qstashMessageId: dispatch.qstashMessageId ?? null }, result: dispatch, updatedAt: new Date() })
      .where(eq(aiAction.id, row.id));
    return (await syncOutreachAction(await loadAction(row.id))) ?? loadAction(row.id);
  } catch (err) {
    const message = err instanceof Error ? err.message : "The send could not start.";
    await transition({
      id: row.id,
      from: ["queued"],
      to: "failed",
      actor: { kind: "system" },
      patch: { completedAt: new Date(), failureReason: message },
      data: { code: err instanceof SendBlockedError ? err.code : "DISPATCH_FAILED" },
    });
    if (err instanceof SendBlockedError) throw new AiActionError("PRECONDITION_FAILED", message);
    throw err;
  }
}

async function campaignCounts(campaignId: string): Promise<{ status: string | null; counts: CampaignDeliveryCounts }> {
  const [campaign] = await db
    .select({ status: niscEmCampaign.status })
    .from(niscEmCampaign)
    .where(eq(niscEmCampaign.id, campaignId))
    .limit(1);
  const res = await db.execute<{ status: string; n: number }>(sql`
    select status, count(*)::int as n from nisc_em_email where campaign_id = ${campaignId} group by status
  `);
  const by = new Map((res as unknown as { rows: Array<{ status: string; n: number }> }).rows.map((r) => [r.status, Number(r.n)]));
  const sentLike = ["SENT", "DELIVERED", "OPENED", "CLICKED", "BOUNCED", "COMPLAINED"];
  return {
    status: campaign?.status ?? null,
    counts: {
      queued: by.get("QUEUED") ?? 0,
      sending: by.get("SENDING") ?? 0,
      sent: sentLike.reduce((s, k) => s + (by.get(k) ?? 0), 0),
      failed: by.get("FAILED") ?? 0,
      uncertain: by.get("UNCERTAIN") ?? 0,
      suppressed: by.get("SUPPRESSED") ?? 0,
    },
  };
}

/** Reads the campaign's recorded delivery back into the action. Never marks success without SES evidence. */
export async function syncOutreachAction(row: AiActionRow): Promise<AiActionRow | null> {
  if (!AI_ACTION_IN_FLIGHT_STATUSES.includes(row.status as AiActionStatus) || !row.subjectId) return row;
  const { status: campaignStatus, counts } = await campaignCounts(row.subjectId);
  const now = new Date();
  if (campaignStatus == null) {
    return transition({
      id: row.id,
      from: [row.status as AiActionStatus],
      to: "requires_reconciliation",
      actor: { kind: "system" },
      patch: { failureReason: "The campaign was deleted while sending.", lastVerifiedAt: now },
    }).catch(() => row);
  }
  const outcome = outreachOutcome(campaignStatus, counts);
  const verification = { campaignStatus, counts, checkedAt: now.toISOString() };
  const actualUnits = counts.sent;
  if (outcome.status === row.status) {
    await db.update(aiAction).set({ verification, actualUnits, lastVerifiedAt: now }).where(eq(aiAction.id, row.id));
    return { ...row, verification, actualUnits, lastVerifiedAt: now };
  }
  if (!canTransitionAiAction(row.status, outcome.status)) return row;
  const terminal = ["succeeded", "failed", "cancelled"].includes(outcome.status);
  return transition({
    id: row.id,
    from: [row.status as AiActionStatus],
    to: outcome.status,
    actor: { kind: "system" },
    patch: {
      verification,
      actualUnits,
      lastVerifiedAt: now,
      failureReason: outcome.reason,
      ...(outcome.status === "executing" ? { executedAt: now } : {}),
      ...(terminal ? { completedAt: now } : {}),
    },
    data: verification,
  });
}

export async function syncOutreachActionsForCampaign(campaignId: string, _actor: Actor | null): Promise<void> {
  const rows = await db
    .select()
    .from(aiAction)
    .where(
      and(
        eq(aiAction.actionType, OUTREACH_SEND_ACTION),
        eq(aiAction.subjectType, "campaign"),
        eq(aiAction.subjectId, campaignId),
        inArray(aiAction.status, [...AI_ACTION_IN_FLIGHT_STATUSES, "awaiting_approval", "approved"]),
      ),
    );
  for (const row of rows) {
    if (row.status === "awaiting_approval" || row.status === "approved") {
      const [c] = await db
        .select({ status: niscEmCampaign.status })
        .from(niscEmCampaign)
        .where(eq(niscEmCampaign.id, campaignId))
        .limit(1);
      if (!c || c.status === "CANCELLED") {
        await transition({
          id: row.id,
          from: [row.status],
          to: "cancelled",
          actor: { kind: "system" },
          patch: { completedAt: new Date(), cancelledAt: new Date(), failureReason: "The campaign was cancelled." },
        });
      }
      continue;
    }
    await syncOutreachAction(row);
  }
}

/**
 * Worker gate, checked at the start of every dispatcher run. Suspended organisations stop
 * sending; organisations that require approval only send while an approved request still matches
 * the campaign.
 */
export async function authorizeDispatchRun(campaignId: string): Promise<{ allowed: true } | { allowed: false; code: string; message: string }> {
  const [campaign] = await db
    .select({ teamId: niscEmCampaign.teamId })
    .from(niscEmCampaign)
    .where(eq(niscEmCampaign.id, campaignId))
    .limit(1);
  if (!campaign) return { allowed: false, code: "CAMPAIGN_NOT_FOUND", message: "Campaign not found." };
  const policy = await loadActionPolicy(campaign.teamId, OUTREACH_SEND_ACTION);
  let hasValidApproval = false;
  let approval: { id: string; status: string } | null = null;
  if (campaign.teamId && effectivePolicyMode(policy.mode) !== "manual" && effectivePolicyMode(policy.mode) !== "suspended") {
    const scope = await computeCampaignScope(campaignId);
    approval = scope ? await findMatchingApproval(campaignId, scope.hash) : null;
    hasValidApproval = Boolean(approval);
  }
  const decision = decideCampaignSend({ mode: policy.mode, channel: "worker", hasValidApproval });
  if (decision.allowed && approval?.status === "queued") {
    await transition({
      id: approval.id,
      from: ["queued"],
      to: "executing",
      actor: { kind: "worker" },
      patch: { executedAt: new Date() },
    }).catch(() => null);
  }
  return decision;
}
