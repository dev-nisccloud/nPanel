/**
 * Pure rules for recurring workflows: which types exist, when the next run is due in the
 * organisation's timezone, how missed slots and retries are handled, and whether a due run may
 * go ahead. No database access, so every rule is unit tested.
 */
import { SEO_SUITE_DATA_CREDIT_COSTS } from "./seo-suite-entitlement-rules";

export const WORKFLOW_CADENCES = ["daily", "every_3_days", "weekly", "monthly"] as const;
export type WorkflowCadence = (typeof WORKFLOW_CADENCES)[number];

export type WorkflowTypeDefinition = {
  type: string;
  label: string;
  subjectType: "seo_project";
  /**
   * SEO data credits for a manual "run now", matching the existing manual refresh. Scheduled runs
   * are part of the plan and reserve none; 0 when the run makes no paid provider call.
   */
  credits: number;
  defaultCadence: WorkflowCadence;
  cadences: readonly WorkflowCadence[];
  timeoutSeconds: number;
  /** The provider may finish after the worker request ends; the run waits and is checked again. */
  waitsOnProvider: boolean;
};

export const WORKFLOW_TYPES: Record<string, WorkflowTypeDefinition> = {
  "seo.rank_check": {
    type: "seo.rank_check",
    label: "Rank tracking",
    subjectType: "seo_project",
    credits: SEO_SUITE_DATA_CREDIT_COSTS.runRankCheck ?? 0,
    defaultCadence: "weekly",
    cadences: ["daily", "every_3_days", "weekly"],
    timeoutSeconds: 900,
    waitsOnProvider: false,
  },
  "seo.audit": {
    type: "seo.audit",
    label: "Website audit",
    subjectType: "seo_project",
    credits: SEO_SUITE_DATA_CREDIT_COSTS.startAudit ?? 0,
    defaultCadence: "weekly",
    cadences: ["weekly", "monthly"],
    timeoutSeconds: 900,
    waitsOnProvider: true,
  },
  "seo.ai_visibility": {
    type: "seo.ai_visibility",
    label: "AI visibility monitoring",
    subjectType: "seo_project",
    credits: SEO_SUITE_DATA_CREDIT_COSTS.refreshAiVisibility ?? 0,
    defaultCadence: "weekly",
    cadences: ["weekly", "monthly"],
    timeoutSeconds: 600,
    waitsOnProvider: false,
  },
  "seo.report": {
    type: "seo.report",
    label: "SEO report",
    subjectType: "seo_project",
    credits: 0,
    defaultCadence: "monthly",
    cadences: ["weekly", "monthly"],
    timeoutSeconds: 300,
    waitsOnProvider: false,
  },
};

export function getWorkflowType(type: string): WorkflowTypeDefinition | null {
  return WORKFLOW_TYPES[type] ?? null;
}

export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz }).format(new Date(0));
    return true;
  } catch {
    return false;
  }
}

type LocalDate = { year: number; month: number; day: number };

function localParts(instant: Date, tz: string): LocalDate & { hour: number; minute: number; second: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { year: get("year"), month: get("month") - 1, day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

function offsetMs(instant: Date, tz: string): number {
  const p = localParts(instant, tz);
  const asUtc = Date.UTC(p.year, p.month, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The UTC instant of `hour`:00 local time on a local calendar date. */
export function zonedTime(date: LocalDate, hour: number, tz: string): Date {
  const guess = Date.UTC(date.year, date.month, date.day, hour);
  let result = guess - offsetMs(new Date(guess), tz);
  const corrected = guess - offsetMs(new Date(result), tz);
  if (corrected !== result) result = corrected;
  return new Date(result);
}

function addDays(date: LocalDate, days: number): LocalDate {
  const d = new Date(Date.UTC(date.year, date.month, date.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
}

function addMonthsClamped(date: LocalDate, months: number, anchorDay: number): LocalDate {
  const first = new Date(Date.UTC(date.year, date.month + months, 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return { year: first.getUTCFullYear(), month: first.getUTCMonth(), day: Math.min(anchorDay, lastDay) };
}

function step(date: LocalDate, cadence: WorkflowCadence, anchorDay: number): LocalDate {
  if (cadence === "daily") return addDays(date, 1);
  if (cadence === "every_3_days") return addDays(date, 3);
  if (cadence === "weekly") return addDays(date, 7);
  return addMonthsClamped(date, 1, anchorDay);
}

export type ScheduleTiming = { cadence: WorkflowCadence; timezone: string; runHour: number };

/** First due time for a new or resumed schedule: the next run hour (local) after `now`. */
export function firstRunAt(timing: ScheduleTiming, now: Date): Date {
  const today = localParts(now, timing.timezone);
  let date: LocalDate = { year: today.year, month: today.month, day: today.day };
  let slot = zonedTime(date, timing.runHour, timing.timezone);
  if (slot.getTime() <= now.getTime()) {
    date = addDays(date, 1);
    slot = zonedTime(date, timing.runHour, timing.timezone);
  }
  return slot;
}

/**
 * After a slot is claimed, the next one. Slots that were missed while the dispatcher was down are
 * not run one by one: the claimed slot runs once and the schedule moves to the first slot after
 * `now`. `missed` counts the slots skipped that way, for the audit log.
 */
export function advanceSchedule(
  timing: ScheduleTiming,
  claimedSlot: Date,
  now: Date,
): { nextRunAt: Date; missed: number } {
  const local = localParts(claimedSlot, timing.timezone);
  const anchorDay = local.day;
  let date: LocalDate = { year: local.year, month: local.month, day: local.day };
  let next = zonedTime(step(date, timing.cadence, anchorDay), timing.runHour, timing.timezone);
  date = step(date, timing.cadence, anchorDay);
  let missed = 0;
  while (next.getTime() <= now.getTime() && missed < 10_000) {
    missed += 1;
    date = step(date, timing.cadence, anchorDay);
    next = zonedTime(date, timing.runHour, timing.timezone);
  }
  return { nextRunAt: next, missed };
}

/** Wait before retry n (1-based): 5, 10, 20, 40 minutes, capped at an hour. */
export function retryDelayMs(attempt: number): number {
  return Math.min(60, 5 * 2 ** Math.max(0, attempt - 1)) * 60_000;
}

/** How long a run may wait on the provider before it is failed. */
export const WORKFLOW_WAIT_DEADLINE_MS = 3 * 60 * 60_000;
/** How often a waiting run is checked again. */
export const WORKFLOW_WAIT_RECHECK_MS = 5 * 60_000;
/** A pending run that was never handed to the queue is retried after this long. */
export const WORKFLOW_ENQUEUE_RETRY_MS = 2 * 60_000;
/** Failures in a row after which a schedule pauses itself and the owner is told. */
export const WORKFLOW_PAUSE_AFTER_FAILURES = 3;

export type RunPrecheck = {
  scheduleStatus: string | null;
  projectAvailable: boolean;
  requesterPermitted: boolean;
  planActive: boolean;
  creditsAvailable: boolean;
  budgetAvailable: boolean;
};

export type RunDecision =
  | { run: true }
  | { run: false; status: "skipped" | "cancelled"; reason: string; schedule: "keep" | "pause" | "cancel" };

/** One decision for a due run. Anything not clearly allowed does not run. */
export function decideRun(c: RunPrecheck): RunDecision {
  if (c.scheduleStatus !== null && c.scheduleStatus !== "active") {
    return { run: false, status: "cancelled", reason: `schedule_${c.scheduleStatus}`, schedule: "keep" };
  }
  if (!c.projectAvailable) return { run: false, status: "skipped", reason: "project_unavailable", schedule: "cancel" };
  if (!c.requesterPermitted) return { run: false, status: "skipped", reason: "permission_revoked", schedule: "pause" };
  if (!c.planActive) return { run: false, status: "skipped", reason: "plan_inactive", schedule: "pause" };
  if (!c.budgetAvailable) return { run: false, status: "skipped", reason: "budget_reached", schedule: "keep" };
  if (!c.creditsAvailable) return { run: false, status: "skipped", reason: "credits_exhausted", schedule: "keep" };
  return { run: true };
}

export const SKIP_REASON_TEXT: Record<string, string> = {
  project_unavailable: "This project was archived or removed, so this schedule was cancelled.",
  permission_revoked: "The person who set up this schedule no longer has SEO access in the team, so it was paused.",
  plan_inactive: "The team has no active Ovnia Discover plan, so this schedule was paused.",
  budget_reached: "This project's monthly data budget is used up. The next run will try again.",
  credits_exhausted: "This month's SEO data credits are used up. The next run will try again after they renew.",
  no_keywords: "No keywords are tracked yet, so there was nothing to check.",
  schedule_paused: "The schedule was paused before this run started.",
  schedule_cancelled: "The schedule was cancelled before this run started.",
};
