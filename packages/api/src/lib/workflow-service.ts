/**
 * Recurring workflows: schedules an organisation turns on, the dispatcher that turns due slots into
 * runs, and the executor the worker calls for each run.
 *
 * Duplicate protection is layered: the dispatcher locks due schedules with SKIP LOCKED, a run row is
 * unique per (schedule, slot), and the executor claims a run with a conditional update so a second
 * delivery of the same message does nothing. A run is marked succeeded only after its result is stored.
 */
import { randomUUID } from "node:crypto";
import { and, desc, eq, gte, inArray, isNull, lte, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import {
  notification,
  seoSuiteAlertEvent,
  seoSuiteAuditIssue,
  seoSuiteAuditRun,
  seoSuiteBudgetAlert,
  seoSuiteProject,
  seoSuiteRankKeyword,
  seoSuiteRankTracker,
  seoSuiteVendorUsage,
  seoFix,
  team,
  teamMember,
  user,
  workflowRun,
  workflowSchedule,
} from "@npanel/db/schema";
import { recordAutomationEvent, type AutomationActor } from "./automation-events";
import { enqueueWorkflowRun } from "./qstash/workflow-jobs";
import { evaluateProjectAlerts } from "./seo-alert-eval";
import { auditCheckLabel } from "./seo-audit-labels";
import { loadProfileForTeam, loadSearchConsolePages, refreshSeoRecommendations } from "./seo-recommendation-refresh";
import { syncSeoFixesForAudit } from "./seo-fix-service";
import {
  loadTeamSeoEntitlement,
  refundSeoDataCredits,
  reserveSeoDataCredits,
  SeoCreditsError,
  type SeoCreditReservation,
} from "./seo-suite-entitlements";
import {
  captureAiVisibility,
  collectSeoSuiteAuditResults,
  createSeoReport,
  markSeoSuiteAuditFailed,
  processSeoSuiteRankTracker,
  startSeoSuiteAudit,
} from "./seo-suite-jobs";
import { contextHasPermission, isAgencyUserRole, loadTeamPermissionContext } from "./team-permissions/assert";
import {
  advanceSchedule,
  decideRun,
  firstRunAt,
  getWorkflowType,
  isValidTimezone,
  retryDelayMs,
  SKIP_REASON_TEXT,
  WORKFLOW_ENQUEUE_RETRY_MS,
  WORKFLOW_PAUSE_AFTER_FAILURES,
  WORKFLOW_WAIT_DEADLINE_MS,
  WORKFLOW_WAIT_RECHECK_MS,
  type WorkflowCadence,
} from "./workflow-rules";

export type WorkflowScheduleRow = typeof workflowSchedule.$inferSelect;
export type WorkflowRunRow = typeof workflowRun.$inferSelect;

export class WorkflowError extends Error {
  constructor(
    readonly code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT" | "FORBIDDEN",
    message: string,
  ) {
    super(message);
  }
}

const SEO_RANK_TRACKER_CADENCES = new Set(["daily", "every_3_days", "weekly"]);

// -----------------------------------------------------------------------------
// Schedules
// -----------------------------------------------------------------------------

export async function upsertWorkflowSchedule(input: {
  teamId: string;
  projectId: string;
  workflowType: string;
  cadence: string;
  timezone?: string;
  runHour?: number;
  actor: AutomationActor & { userId: string };
  now?: Date;
}): Promise<WorkflowScheduleRow> {
  const def = getWorkflowType(input.workflowType);
  if (!def) throw new WorkflowError("BAD_REQUEST", "Unknown workflow type.");
  if (!(def.cadences as readonly string[]).includes(input.cadence)) {
    throw new WorkflowError("BAD_REQUEST", `${def.label} can run ${def.cadences.join(", ").replace(/_/g, " ")}.`);
  }
  const timezone = input.timezone ?? "Africa/Nairobi";
  if (!isValidTimezone(timezone)) throw new WorkflowError("BAD_REQUEST", "Unknown timezone.");
  const runHour = input.runHour ?? 6;
  if (!Number.isInteger(runHour) || runHour < 0 || runHour > 23) throw new WorkflowError("BAD_REQUEST", "Run hour must be 0 to 23.");
  const now = input.now ?? new Date();
  const timing = { cadence: input.cadence as WorkflowCadence, timezone, runHour };

  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(workflowSchedule)
      .where(
        and(
          eq(workflowSchedule.workflowType, def.type),
          eq(workflowSchedule.subjectType, def.subjectType),
          eq(workflowSchedule.subjectId, input.projectId),
          sql`${workflowSchedule.status} <> 'cancelled'`,
        ),
      )
      .for("update")
      .limit(1);
    if (existing) {
      if (existing.teamId !== input.teamId) throw new WorkflowError("NOT_FOUND", "Schedule not found.");
      const timingChanged = existing.cadence !== timing.cadence || existing.timezone !== timezone || existing.runHour !== runHour;
      const [row] = await tx
        .update(workflowSchedule)
        .set({
          cadence: timing.cadence,
          timezone,
          runHour,
          nextRunAt: timingChanged && existing.status === "active" ? firstRunAt(timing, now) : existing.nextRunAt,
          updatedAt: now,
        })
        .where(eq(workflowSchedule.id, existing.id))
        .returning();
      return { row: row!, created: false };
    }
    const [row] = await tx
      .insert(workflowSchedule)
      .values({
        id: randomUUID(),
        teamId: input.teamId,
        workflowType: def.type,
        subjectType: def.subjectType,
        subjectId: input.projectId,
        cadence: timing.cadence,
        timezone,
        runHour,
        status: "active",
        nextRunAt: firstRunAt(timing, now),
        timeoutSeconds: def.timeoutSeconds,
        createdById: input.actor.userId,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return { row: row!, created: true };
  });

  if (def.type === "seo.rank_check" && SEO_RANK_TRACKER_CADENCES.has(timing.cadence)) {
    await db
      .update(seoSuiteRankTracker)
      .set({ schedule: timing.cadence, enabled: true, nextRunAt: result.row.nextRunAt, updatedAt: now })
      .where(eq(seoSuiteRankTracker.projectId, input.projectId));
  }
  await recordAutomationEvent({
    teamId: input.teamId,
    subjectType: "workflow_schedule",
    subjectId: result.row.id,
    actor: input.actor,
    event: result.created ? "schedule_created" : "schedule_updated",
    message: `${def.label}: ${timing.cadence.replace(/_/g, " ")} at ${String(runHour).padStart(2, "0")}:00 ${timezone}.`,
    data: { cadence: timing.cadence, timezone, runHour, nextRunAt: result.row.nextRunAt },
  });
  return result.row;
}

export async function loadSchedule(id: string): Promise<WorkflowScheduleRow> {
  const [row] = await db.select().from(workflowSchedule).where(eq(workflowSchedule.id, id)).limit(1);
  if (!row) throw new WorkflowError("NOT_FOUND", "Schedule not found.");
  return row;
}

export async function setScheduleState(input: {
  scheduleId: string;
  action: "pause" | "resume" | "cancel";
  actor: AutomationActor;
  reason?: string | null;
  now?: Date;
}): Promise<WorkflowScheduleRow> {
  const s = await loadSchedule(input.scheduleId);
  const now = input.now ?? new Date();
  const actorId = input.actor.kind === "user" || input.actor.kind === "staff" ? input.actor.userId : null;
  let patch: Partial<typeof workflowSchedule.$inferInsert>;
  let from: string[];
  if (input.action === "pause") {
    from = ["active"];
    patch = { status: "paused", pausedAt: now, pausedById: actorId, pauseReason: input.reason ?? null };
  } else if (input.action === "resume") {
    from = ["paused"];
    patch = {
      status: "active",
      pausedAt: null,
      pausedById: null,
      pauseReason: null,
      consecutiveFailures: 0,
      nextRunAt: firstRunAt({ cadence: s.cadence as WorkflowCadence, timezone: s.timezone, runHour: s.runHour }, now),
    };
  } else {
    from = ["active", "paused"];
    patch = { status: "cancelled", cancelledAt: now, cancelledById: actorId, nextRunAt: null };
  }
  const [row] = await db
    .update(workflowSchedule)
    .set({ ...patch, updatedAt: now })
    .where(and(eq(workflowSchedule.id, s.id), inArray(workflowSchedule.status, from)))
    .returning();
  if (!row) throw new WorkflowError("CONFLICT", `This schedule is ${s.status}.`);
  if (input.action !== "resume") {
    await db
      .update(workflowRun)
      .set({ status: "cancelled", skipReason: `schedule_${row.status}`, finishedAt: now, updatedAt: now })
      .where(and(eq(workflowRun.scheduleId, s.id), inArray(workflowRun.status, ["pending", "queued"]), eq(workflowRun.attempt, 0)));
  }
  await recordAutomationEvent({
    teamId: s.teamId,
    subjectType: "workflow_schedule",
    subjectId: s.id,
    actor: input.actor,
    event: `schedule_${row.status === "active" ? "resumed" : row.status}`,
    message: `${getWorkflowType(s.workflowType)?.label ?? "Scheduled work"} ${row.status === "active" ? "resumed" : row.status === "paused" ? "paused" : "turned off"}.${input.reason ? ` ${input.reason}` : ""}`,
    data: { nextRunAt: row.nextRunAt },
  });
  return row;
}

// -----------------------------------------------------------------------------
// Dispatcher
// -----------------------------------------------------------------------------

export type DispatchResult = { created: number; requeued: number; timedOut: number; enqueued: number; enqueueFailed: number };

type Enqueue = (run: { id: string; attempt: number }) => Promise<{ queued: boolean; messageId?: string }>;

/**
 * Turns due schedule slots into runs, recovers runs that were never queued or whose worker
 * stopped, and hands them to the queue. Safe to call concurrently and repeatedly.
 */
export async function dispatchDueWorkflows(opts: { now?: Date; limit?: number; enqueue?: Enqueue } = {}): Promise<DispatchResult> {
  const now = opts.now ?? new Date();
  const limit = opts.limit ?? 50;
  const enqueue = opts.enqueue ?? enqueueWorkflowRun;
  const out: DispatchResult = { created: 0, requeued: 0, timedOut: 0, enqueued: 0, enqueueFailed: 0 };

  const createdEvents: Array<{ teamId: string; scheduleId: string; runId: string; slot: Date; missed: number }> = [];
  await db.transaction(async (tx) => {
    const due = await tx
      .select()
      .from(workflowSchedule)
      .where(and(eq(workflowSchedule.status, "active"), lte(workflowSchedule.nextRunAt, now)))
      .orderBy(workflowSchedule.nextRunAt)
      .limit(limit)
      .for("update", { skipLocked: true });
    for (const s of due) {
      const slot = s.nextRunAt!;
      const def = getWorkflowType(s.workflowType);
      const { nextRunAt, missed } = advanceSchedule({ cadence: s.cadence as WorkflowCadence, timezone: s.timezone, runHour: s.runHour }, slot, now);
      const runId = randomUUID();
      const inserted = await tx
        .insert(workflowRun)
        .values({
          id: runId,
          scheduleId: s.id,
          teamId: s.teamId,
          workflowType: s.workflowType,
          subjectType: s.subjectType,
          subjectId: s.subjectId,
          scheduledFor: slot,
          trigger: "schedule",
          status: "pending",
          maxAttempts: s.maxAttempts,
          estimatedUnits: def?.credits ?? 0,
          requestedById: s.createdById,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: workflowRun.id });
      await tx.update(workflowSchedule).set({ nextRunAt, updatedAt: now }).where(eq(workflowSchedule.id, s.id));
      if (inserted.length) {
        out.created += 1;
        createdEvents.push({ teamId: s.teamId, scheduleId: s.id, runId, slot, missed });
      }
    }
  });
  for (const e of createdEvents) {
    await recordAutomationEvent({
      teamId: e.teamId,
      subjectType: "workflow_run",
      subjectId: e.runId,
      actor: { kind: "system" },
      event: "run_scheduled",
      message: e.missed ? `${e.missed} earlier slot${e.missed === 1 ? " was" : "s were"} missed and skipped; this run covers them.` : null,
      data: { scheduleId: e.scheduleId, scheduledFor: e.slot, missed: e.missed },
    });
  }

  // A worker that stopped mid-run: retry while attempts remain, otherwise time out.
  const expired = await db
    .select()
    .from(workflowRun)
    .where(and(eq(workflowRun.status, "running"), lte(workflowRun.leaseExpiresAt, now)))
    .limit(limit);
  for (const run of expired) {
    if (run.attempt < run.maxAttempts) {
      const [row] = await db
        .update(workflowRun)
        .set({ status: "queued", nextAttemptAt: now, leaseExpiresAt: null, error: "The worker stopped before the run finished.", updatedAt: now })
        .where(and(eq(workflowRun.id, run.id), eq(workflowRun.status, "running")))
        .returning({ id: workflowRun.id });
      if (row) out.requeued += 1;
    } else {
      const done = await finishRun(run, { status: "timed_out", error: "The run did not finish within its time limit.", now });
      if (done) {
        out.timedOut += 1;
        await afterFailure(run, "The run did not finish within its time limit.", now);
      }
    }
  }

  const ready = await db
    .select()
    .from(workflowRun)
    .where(
      or(
        and(eq(workflowRun.status, "pending"), or(isNull(workflowRun.nextAttemptAt), lte(workflowRun.nextAttemptAt, now))),
        and(inArray(workflowRun.status, ["queued", "waiting"]), lte(workflowRun.nextAttemptAt, now)),
      ),
    )
    .orderBy(workflowRun.createdAt)
    .limit(limit);
  for (const run of ready) {
    try {
      const r = await enqueue({ id: run.id, attempt: run.attempt });
      if (!r.queued) {
        out.enqueueFailed += 1;
        await db
          .update(workflowRun)
          .set({ nextAttemptAt: new Date(now.getTime() + WORKFLOW_ENQUEUE_RETRY_MS), error: "No queue is configured for workflow runs.", updatedAt: now })
          .where(eq(workflowRun.id, run.id));
        continue;
      }
      const watchdog = new Date(now.getTime() + (run.status === "waiting" ? WORKFLOW_WAIT_RECHECK_MS : 900_000 + 60_000));
      await db
        .update(workflowRun)
        .set({ status: run.status === "pending" ? "queued" : run.status, queueMessageId: r.messageId ?? null, nextAttemptAt: watchdog, updatedAt: now })
        .where(and(eq(workflowRun.id, run.id), eq(workflowRun.status, run.status)));
      out.enqueued += 1;
    } catch (err) {
      out.enqueueFailed += 1;
      await db
        .update(workflowRun)
        .set({
          nextAttemptAt: new Date(now.getTime() + WORKFLOW_ENQUEUE_RETRY_MS),
          error: `Queue publish failed: ${err instanceof Error ? err.message.slice(0, 200) : "unknown error"}`,
          updatedAt: now,
        })
        .where(eq(workflowRun.id, run.id));
    }
  }
  return out;
}

// -----------------------------------------------------------------------------
// Executor
// -----------------------------------------------------------------------------

type HandlerOutcome = { state: "done"; result: Record<string, unknown> } | { state: "waiting"; result: Record<string, unknown> };

export type ExecuteResult =
  | { state: "ignored" }
  | { state: "skipped" | "cancelled"; reason: string }
  | { state: "waiting" }
  | { state: "succeeded"; result: Record<string, unknown> }
  | { state: "retrying"; error: string }
  | { state: "failed"; error: string };

async function finishRun(
  run: WorkflowRunRow,
  p: { status: "succeeded" | "failed" | "skipped" | "timed_out" | "cancelled"; error?: string | null; skipReason?: string | null; result?: Record<string, unknown>; now: Date },
): Promise<boolean> {
  const usage = await db
    .select({
      units: sql<number>`coalesce(sum(${seoSuiteVendorUsage.units}), 0)::int`,
      cost: sql<number | null>`sum(${seoSuiteVendorUsage.costEstimate})`,
    })
    .from(seoSuiteVendorUsage)
    .where(sql`${seoSuiteVendorUsage.meta}->>'workflowRunId' = ${run.id}`);
  const [row] = await db
    .update(workflowRun)
    .set({
      status: p.status,
      error: p.error ?? null,
      skipReason: p.skipReason ?? null,
      result: p.result ?? (run.result as Record<string, unknown> | null) ?? null,
      providerUnits: usage[0]?.units ?? 0,
      providerCostEstimate: usage[0]?.cost ?? null,
      finishedAt: p.now,
      leaseExpiresAt: null,
      nextAttemptAt: null,
      updatedAt: p.now,
    })
    .where(and(eq(workflowRun.id, run.id), inArray(workflowRun.status, ["pending", "queued", "running", "waiting"])))
    .returning({ id: workflowRun.id });
  if (!row) return false;
  if (run.scheduleId && p.status !== "cancelled") {
    await db
      .update(workflowSchedule)
      .set({
        lastRunAt: p.now,
        lastRunStatus: p.status,
        ...(p.status === "succeeded" ? { consecutiveFailures: 0 } : {}),
        updatedAt: p.now,
      })
      .where(eq(workflowSchedule.id, run.scheduleId));
  }
  await recordAutomationEvent({
    teamId: run.teamId,
    subjectType: "workflow_run",
    subjectId: run.id,
    actor: { kind: "worker" },
    event: `run_${p.status}`,
    message: p.status === "skipped" || p.status === "cancelled" ? (SKIP_REASON_TEXT[p.skipReason ?? ""] ?? p.skipReason ?? null) : (p.error ?? null),
    data: { workflowType: run.workflowType, attempt: run.attempt, providerUnits: usage[0]?.units ?? 0, result: p.result ?? null },
  });
  return true;
}

async function notifyTeam(teamId: string, extraUserId: string | null, title: string, message: string, link: string, metadata: Record<string, unknown>) {
  const owners = await db
    .select({ userId: teamMember.userId })
    .from(teamMember)
    .where(and(eq(teamMember.teamId, teamId), eq(teamMember.role, "OWNER")));
  const ids = new Set(owners.map((o) => o.userId));
  if (extraUserId) {
    const [exists] = await db.select({ id: user.id }).from(user).where(eq(user.id, extraUserId)).limit(1);
    if (exists) ids.add(extraUserId);
  }
  const now = new Date();
  for (const userId of ids) {
    await db.insert(notification).values({
      id: randomUUID(),
      userId,
      teamId,
      type: "SEO",
      priority: "NORMAL",
      title,
      message,
      link,
      metadata,
      seen: false,
      createdAt: now,
      updatedAt: now,
    });
  }
}

async function projectLink(teamId: string, projectId: string): Promise<string> {
  const [t] = await db.select({ slug: team.slug }).from(team).where(eq(team.id, teamId)).limit(1);
  return t?.slug ? `/${t.slug}/seo-suite/${projectId}` : `/seo-suite/${projectId}`;
}

async function afterFailure(run: WorkflowRunRow, error: string, now: Date) {
  if (run.creditReservation) {
    await refundSeoDataCredits(run.creditReservation as SeoCreditReservation, run.requestedById ?? "", "workflow_failed").catch((e) =>
      console.error("[workflow] credit refund failed", e),
    );
  }
  const def = getWorkflowType(run.workflowType);
  let paused = false;
  if (run.scheduleId) {
    const [s] = await db
      .update(workflowSchedule)
      .set({ consecutiveFailures: sql`${workflowSchedule.consecutiveFailures} + 1`, updatedAt: now })
      .where(eq(workflowSchedule.id, run.scheduleId))
      .returning();
    if (s && s.status === "active" && s.consecutiveFailures >= WORKFLOW_PAUSE_AFTER_FAILURES) {
      await setScheduleState({ scheduleId: s.id, action: "pause", actor: { kind: "system" }, reason: `Paused after ${s.consecutiveFailures} failed runs in a row.`, now });
      paused = true;
    }
  }
  await notifyTeam(
    run.teamId,
    run.requestedById,
    `${def?.label ?? "Scheduled work"} failed`,
    `${error}${paused ? " The schedule was paused after repeated failures; resume it once the cause is fixed." : " Credits reserved for it were returned."}`,
    await projectLink(run.teamId, run.subjectId),
    { workflowRunId: run.id, workflowType: run.workflowType },
  ).catch((e) => console.error("[workflow] failure notification failed", e));
}

async function monthSpend(projectId: string, now: Date): Promise<number> {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [row] = await db
    .select({ cost: sql<number>`coalesce(sum(${seoSuiteVendorUsage.costEstimate}), 0)` })
    .from(seoSuiteVendorUsage)
    .where(and(eq(seoSuiteVendorUsage.projectId, projectId), gte(seoSuiteVendorUsage.createdAt, start)));
  return Number(row?.cost ?? 0);
}

async function requesterPermitted(teamId: string, userId: string | null): Promise<boolean> {
  if (!userId) return false;
  const [u] = await db.select({ role: user.role, banned: user.banned }).from(user).where(eq(user.id, userId)).limit(1);
  if (!u || u.banned) return false;
  if (isAgencyUserRole(u.role)) return true;
  const ctx = await loadTeamPermissionContext({ teamId, userId });
  return ctx != null && contextHasPermission(ctx, "seo.reports", "write");
}

/** Runs one workflow run. Called by the worker; a repeat delivery of a finished run does nothing. */
export async function executeWorkflowRun(runId: string, opts: { now?: Date } = {}): Promise<ExecuteResult> {
  const now = opts.now ?? new Date();
  const [before] = await db.select().from(workflowRun).where(eq(workflowRun.id, runId)).limit(1);
  if (!before || !["pending", "queued", "waiting"].includes(before.status)) return { state: "ignored" };
  const def = getWorkflowType(before.workflowType);
  const resuming = before.status === "waiting";
  const timeoutMs = (def?.timeoutSeconds ?? 900) * 1000;
  const [run] = await db
    .update(workflowRun)
    .set({
      status: "running",
      attempt: resuming ? before.attempt : before.attempt + 1,
      startedAt: before.startedAt ?? now,
      leaseExpiresAt: new Date(now.getTime() + timeoutMs),
      deadlineAt: before.deadlineAt ?? (def?.waitsOnProvider ? new Date(now.getTime() + WORKFLOW_WAIT_DEADLINE_MS) : null),
      updatedAt: now,
    })
    .where(and(eq(workflowRun.id, runId), eq(workflowRun.status, before.status)))
    .returning();
  if (!run) return { state: "ignored" };

  const [project] = await db.select().from(seoSuiteProject).where(eq(seoSuiteProject.id, run.subjectId)).limit(1);
  if (!def || !project) {
    await finishRun(run, { status: "skipped", skipReason: "project_unavailable", now });
    if (run.scheduleId) await setScheduleState({ scheduleId: run.scheduleId, action: "cancel", actor: { kind: "system" }, reason: SKIP_REASON_TEXT.project_unavailable, now }).catch(() => {});
    return { state: "skipped", reason: "project_unavailable" };
  }

  if (!resuming) {
    const decision = await precheck(run, project, def.credits, now);
    if (decision) return decision;
  }

  try {
    const outcome = await runHandler(run, project, now);
    if (outcome.state === "waiting") {
      if (run.deadlineAt && now.getTime() > run.deadlineAt.getTime()) {
        const auditRunId = String(outcome.result.auditRunId ?? "");
        if (auditRunId) await markSeoSuiteAuditFailed(auditRunId, "The crawl did not finish in time.");
        const error = "The website crawl did not finish within 3 hours.";
        await finishRun(run, { status: "failed", error, result: outcome.result, now });
        await afterFailure(run, error, now);
        return { state: "failed", error };
      }
      await db
        .update(workflowRun)
        .set({ status: "waiting", result: outcome.result, leaseExpiresAt: null, nextAttemptAt: new Date(now.getTime() + WORKFLOW_WAIT_RECHECK_MS), updatedAt: now })
        .where(and(eq(workflowRun.id, run.id), eq(workflowRun.status, "running")));
      return { state: "waiting" };
    }
    await finishRun(run, { status: "succeeded", result: outcome.result, now });
    if (run.workflowType === "seo.rank_check" || run.workflowType === "seo.audit" || run.workflowType === "seo.ai_visibility") {
      await evaluateProjectAlerts(project.id).catch((err) => console.error("[seo-alert] evaluation failed", err));
    }
    return { state: "succeeded", result: outcome.result };
  } catch (err) {
    const error = err instanceof Error ? err.message.slice(0, 500) : "The run failed.";
    if (run.attempt < run.maxAttempts) {
      await db
        .update(workflowRun)
        .set({ status: "queued", error, leaseExpiresAt: null, nextAttemptAt: new Date(now.getTime() + retryDelayMs(run.attempt)), updatedAt: now })
        .where(and(eq(workflowRun.id, run.id), eq(workflowRun.status, "running")));
      await recordAutomationEvent({
        teamId: run.teamId,
        subjectType: "workflow_run",
        subjectId: run.id,
        actor: { kind: "worker" },
        event: "run_retry_scheduled",
        message: error,
        data: { attempt: run.attempt, maxAttempts: run.maxAttempts },
      });
      return { state: "retrying", error };
    }
    const auditRunId = typeof (run.result as { auditRunId?: unknown } | null)?.auditRunId === "string" ? String((run.result as { auditRunId: string }).auditRunId) : null;
    if (auditRunId) await markSeoSuiteAuditFailed(auditRunId, error);
    await finishRun(run, { status: "failed", error, now });
    await afterFailure(run, error, now);
    return { state: "failed", error };
  }
}

async function precheck(
  run: WorkflowRunRow,
  project: typeof seoSuiteProject.$inferSelect,
  credits: number,
  now: Date,
): Promise<ExecuteResult | null> {
  const schedule = run.scheduleId ? await loadSchedule(run.scheduleId).catch(() => null) : null;
  const entitlement = await loadTeamSeoEntitlement(run.teamId);
  const [budget] = await db
    .select()
    .from(seoSuiteBudgetAlert)
    .where(and(eq(seoSuiteBudgetAlert.projectId, project.id), eq(seoSuiteBudgetAlert.enabled, 1)))
    .limit(1);
  const base = {
    scheduleStatus: run.trigger === "schedule" ? (schedule?.status ?? "cancelled") : null,
    projectAvailable: !project.archivedAt && project.teamId === run.teamId,
    requesterPermitted: await requesterPermitted(run.teamId, run.requestedById),
    planActive: entitlement != null,
    budgetAvailable: !budget || (await monthSpend(project.id, now)) < budget.monthlyBudget,
    creditsAvailable: true,
  };
  let decision = decideRun(base);

  if (decision.run && run.workflowType === "seo.rank_check") {
    const [kw] = await db.select({ id: seoSuiteRankKeyword.id }).from(seoSuiteRankKeyword).where(eq(seoSuiteRankKeyword.projectId, project.id)).limit(1);
    if (!kw) decision = { run: false, status: "skipped", reason: "no_keywords", schedule: "keep" };
  }

  // Scheduled checks are part of the plan (pricing decision, 29 Nov 2026); only "run now" spends credits.
  if (decision.run && credits > 0 && run.trigger === "manual" && !run.creditReservation) {
    try {
      const reservation = await reserveSeoDataCredits({
        entitlement: entitlement!,
        userId: run.requestedById!,
        procedure: `workflow:${run.workflowType}`,
        cost: credits,
        projectId: project.id,
      });
      await db.update(workflowRun).set({ creditReservation: reservation, reservedUnits: credits }).where(eq(workflowRun.id, run.id));
      run.creditReservation = reservation;
    } catch (err) {
      if (!(err instanceof SeoCreditsError)) throw err;
      decision = decideRun({ ...base, creditsAvailable: false });
    }
  }
  if (decision.run) return null;

  await finishRun(run, { status: decision.status, skipReason: decision.reason, now });
  if (run.scheduleId && decision.schedule !== "keep") {
    await setScheduleState({
      scheduleId: run.scheduleId,
      action: decision.schedule,
      actor: { kind: "system" },
      reason: SKIP_REASON_TEXT[decision.reason] ?? decision.reason,
      now,
    }).catch(() => {});
  }
  if (decision.status === "skipped" && decision.reason !== "no_keywords") {
    await notifyTeam(
      run.teamId,
      run.requestedById,
      `${getWorkflowType(run.workflowType)?.label ?? "Scheduled work"} did not run`,
      SKIP_REASON_TEXT[decision.reason] ?? decision.reason,
      await projectLink(run.teamId, project.id),
      { workflowRunId: run.id, reason: decision.reason },
    ).catch((e) => console.error("[workflow] skip notification failed", e));
  }
  return { state: decision.status, reason: decision.reason };
}

async function runHandler(run: WorkflowRunRow, project: typeof seoSuiteProject.$inferSelect, now: Date): Promise<HandlerOutcome> {
  const scope = { projectId: project.id, teamId: project.teamId, userId: run.requestedById ?? undefined, workflowRunId: run.id };
  switch (run.workflowType) {
    case "seo.rank_check": {
      const [tracker] = await db.select().from(seoSuiteRankTracker).where(eq(seoSuiteRankTracker.projectId, project.id)).limit(1);
      if (!tracker) throw new Error("No rank tracker for this project.");
      const r = await processSeoSuiteRankTracker({ trackerId: tracker.id, projectId: project.id, userId: scope.userId, workflowRunId: run.id });
      if (r.keywords > 0 && r.checked === 0) throw new Error(`All ${r.keywords} keyword checks failed.`);
      return { state: "done", result: { checked: r.checked, keywords: r.keywords, failed: r.failed } };
    }
    case "seo.audit":
      return runAudit(run, project, scope, now);
    case "seo.ai_visibility": {
      const r = await captureAiVisibility({ project, userId: scope.userId, workflowRunId: run.id });
      return { state: "done", result: { snapshotId: r.snapshotId, mentions: r.mentions } };
    }
    case "seo.report": {
      const fixes = await db
        .select({ status: seoFix.status, count: sql<number>`count(*)::int` })
        .from(seoFix)
        .where(eq(seoFix.projectId, project.id))
        .groupBy(seoFix.status);
      const recentRuns = await db
        .select({ type: workflowRun.workflowType, status: workflowRun.status, finishedAt: workflowRun.finishedAt, result: workflowRun.result })
        .from(workflowRun)
        .where(and(eq(workflowRun.subjectId, project.id), inArray(workflowRun.status, ["succeeded", "failed", "skipped"])))
        .orderBy(desc(workflowRun.finishedAt))
        .limit(10);
      const r = await createSeoReport({
        project,
        reportType: "scheduled",
        title: `${project.name} SEO report ${now.toISOString().slice(0, 10)}`,
        extra: { fixes: Object.fromEntries(fixes.map((f) => [f.status, f.count])), recentRuns },
      });
      return { state: "done", result: { reportId: r.id } };
    }
    default:
      throw new Error(`No handler for ${run.workflowType}.`);
  }
}

async function runAudit(
  run: WorkflowRunRow,
  project: typeof seoSuiteProject.$inferSelect,
  scope: { projectId: string; teamId: string | null; userId?: string; workflowRunId: string },
  now: Date,
): Promise<HandlerOutcome> {
  let auditRunId = (run.result as { auditRunId?: string } | null)?.auditRunId ?? null;
  if (!auditRunId) {
    auditRunId = randomUUID();
    const schedule = run.scheduleId ? await loadSchedule(run.scheduleId).catch(() => null) : null;
    const maxPages = Number((schedule?.config as { maxPages?: unknown } | null)?.maxPages ?? 100);
    await db.insert(seoSuiteAuditRun).values({
      id: auditRunId,
      projectId: project.id,
      targetUrl: project.primaryDomain.startsWith("http") ? project.primaryDomain : `https://${project.primaryDomain}`,
      status: "pending",
      maxPages: Number.isFinite(maxPages) ? Math.min(Math.max(1, maxPages), 500) : 100,
      createdAt: now,
    });
    await db.update(workflowRun).set({ result: { auditRunId } }).where(eq(workflowRun.id, run.id));
    run.result = { auditRunId };
  }
  const input = { auditRunId, projectId: project.id, userId: scope.userId, teamId: project.teamId, workflowRunId: run.id };
  await startSeoSuiteAudit(input);
  const collected = await collectSeoSuiteAuditResults(input);
  if (!collected.done) return { state: "waiting", result: { auditRunId } };

  const newIssues = await recordNewIssues(project.id, auditRunId);
  const profile = await loadProfileForTeam(project.teamId);
  const searchConsole = await loadSearchConsolePages(project.gscSiteId);
  const recs = await refreshSeoRecommendations({ projectId: project.id, teamId: project.teamId, domain: project.primaryDomain, gscSiteId: project.gscSiteId, searchConsole });
  const fixes = project.teamId
    ? await syncSeoFixesForAudit({ teamId: project.teamId, projectId: project.id, auditRunId, profile, searchConsolePages: searchConsole.pages, actor: { kind: "worker" } })
    : { created: 0, resolved: 0, superseded: 0 };
  return {
    state: "done",
    result: {
      auditRunId,
      score: collected.score,
      issues: collected.issues,
      pages: collected.pages,
      newIssues,
      recommendations: recs.length,
      searchConsole: searchConsole.state,
      fixes,
    },
  };
}

/** Issues in this audit that the previous completed audit did not have, stored as alert events. */
async function recordNewIssues(projectId: string, auditRunId: string): Promise<number> {
  const [previous] = await db
    .select({ id: seoSuiteAuditRun.id })
    .from(seoSuiteAuditRun)
    .where(and(eq(seoSuiteAuditRun.projectId, projectId), eq(seoSuiteAuditRun.status, "completed"), sql`${seoSuiteAuditRun.id} <> ${auditRunId}`))
    .orderBy(desc(seoSuiteAuditRun.completedAt))
    .limit(1);
  if (!previous) return 0;
  const [current, before] = await Promise.all([
    db.select().from(seoSuiteAuditIssue).where(eq(seoSuiteAuditIssue.auditRunId, auditRunId)),
    db.select({ title: seoSuiteAuditIssue.title, evidence: seoSuiteAuditIssue.evidence }).from(seoSuiteAuditIssue).where(eq(seoSuiteAuditIssue.auditRunId, previous.id)),
  ]);
  const prior = new Map(before.map((b) => [auditCheckLabel(b.title).toLowerCase(), Number((b.evidence as { count?: unknown } | null)?.count ?? 0)]));
  const fresh = current.filter((c) => !prior.has(auditCheckLabel(c.title).toLowerCase()));
  if (fresh.length) {
    await db.insert(seoSuiteAlertEvent).values(
      fresh.map((c) => ({
        id: randomUUID(),
        projectId,
        title: `New issue: ${auditCheckLabel(c.title)}`,
        message: `${c.description ?? ""} Not present in the previous audit.`.trim(),
        severity: c.severity === "error" ? "critical" : "warning",
        payload: { auditRunId, previousAuditRunId: previous.id, issueId: c.id, evidence: c.evidence },
        createdAt: new Date(),
      })),
    );
  }
  return fresh.length;
}

/** A person asks for one run now. It goes through the same checks, credits and worker as a scheduled run. */
export async function requestManualRun(input: {
  teamId: string;
  projectId: string;
  workflowType: string;
  actor: AutomationActor & { userId: string };
  now?: Date;
}): Promise<WorkflowRunRow> {
  const def = getWorkflowType(input.workflowType);
  if (!def) throw new WorkflowError("BAD_REQUEST", "Unknown workflow type.");
  const now = input.now ?? new Date();
  const [open] = await db
    .select({ id: workflowRun.id })
    .from(workflowRun)
    .where(
      and(
        eq(workflowRun.subjectId, input.projectId),
        eq(workflowRun.workflowType, def.type),
        inArray(workflowRun.status, ["pending", "queued", "running", "waiting"]),
      ),
    )
    .limit(1);
  if (open) throw new WorkflowError("CONFLICT", `${def.label} is already running for this project.`);
  const [row] = await db
    .insert(workflowRun)
    .values({
      id: randomUUID(),
      scheduleId: null,
      teamId: input.teamId,
      workflowType: def.type,
      subjectType: def.subjectType,
      subjectId: input.projectId,
      scheduledFor: now,
      trigger: "manual",
      status: "pending",
      estimatedUnits: def.credits,
      requestedById: input.actor.userId,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  await recordAutomationEvent({ teamId: input.teamId, subjectType: "workflow_run", subjectId: row!.id, actor: input.actor, event: "run_requested", message: `${def.label} requested now.` });
  return row!;
}
