export declare const WORKFLOW_CADENCES: readonly ["daily", "every_3_days", "weekly", "monthly"];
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
export declare const WORKFLOW_TYPES: Record<string, WorkflowTypeDefinition>;
export declare function getWorkflowType(type: string): WorkflowTypeDefinition | null;
export declare function isValidTimezone(tz: string): boolean;
type LocalDate = {
    year: number;
    month: number;
    day: number;
};
/** The UTC instant of `hour`:00 local time on a local calendar date. */
export declare function zonedTime(date: LocalDate, hour: number, tz: string): Date;
export type ScheduleTiming = {
    cadence: WorkflowCadence;
    timezone: string;
    runHour: number;
};
/** First due time for a new or resumed schedule: the next run hour (local) after `now`. */
export declare function firstRunAt(timing: ScheduleTiming, now: Date): Date;
/**
 * After a slot is claimed, the next one. Slots that were missed while the dispatcher was down are
 * not run one by one: the claimed slot runs once and the schedule moves to the first slot after
 * `now`. `missed` counts the slots skipped that way, for the audit log.
 */
export declare function advanceSchedule(timing: ScheduleTiming, claimedSlot: Date, now: Date): {
    nextRunAt: Date;
    missed: number;
};
/** Wait before retry n (1-based): 5, 10, 20, 40 minutes, capped at an hour. */
export declare function retryDelayMs(attempt: number): number;
/** How long a run may wait on the provider before it is failed. */
export declare const WORKFLOW_WAIT_DEADLINE_MS: number;
/** How often a waiting run is checked again. */
export declare const WORKFLOW_WAIT_RECHECK_MS: number;
/** A pending run that was never handed to the queue is retried after this long. */
export declare const WORKFLOW_ENQUEUE_RETRY_MS: number;
/** Failures in a row after which a schedule pauses itself and the owner is told. */
export declare const WORKFLOW_PAUSE_AFTER_FAILURES = 3;
export type RunPrecheck = {
    scheduleStatus: string | null;
    projectAvailable: boolean;
    requesterPermitted: boolean;
    planActive: boolean;
    creditsAvailable: boolean;
    budgetAvailable: boolean;
};
export type RunDecision = {
    run: true;
} | {
    run: false;
    status: "skipped" | "cancelled";
    reason: string;
    schedule: "keep" | "pause" | "cancel";
};
/** One decision for a due run. Anything not clearly allowed does not run. */
export declare function decideRun(c: RunPrecheck): RunDecision;
export declare const SKIP_REASON_TEXT: Record<string, string>;
export {};
