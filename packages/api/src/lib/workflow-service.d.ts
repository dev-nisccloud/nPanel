import { workflowRun, workflowSchedule } from "@npanel/db/schema";
import { type AutomationActor } from "./automation-events";
export type WorkflowScheduleRow = typeof workflowSchedule.$inferSelect;
export type WorkflowRunRow = typeof workflowRun.$inferSelect;
export declare class WorkflowError extends Error {
    readonly code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT" | "FORBIDDEN";
    constructor(code: "NOT_FOUND" | "BAD_REQUEST" | "CONFLICT" | "FORBIDDEN", message: string);
}
export declare function upsertWorkflowSchedule(input: {
    teamId: string;
    projectId: string;
    workflowType: string;
    cadence: string;
    timezone?: string;
    runHour?: number;
    actor: AutomationActor & {
        userId: string;
    };
    now?: Date;
}): Promise<WorkflowScheduleRow>;
export declare function loadSchedule(id: string): Promise<WorkflowScheduleRow>;
export declare function setScheduleState(input: {
    scheduleId: string;
    action: "pause" | "resume" | "cancel";
    actor: AutomationActor;
    reason?: string | null;
    now?: Date;
}): Promise<WorkflowScheduleRow>;
export type DispatchResult = {
    created: number;
    requeued: number;
    timedOut: number;
    enqueued: number;
    enqueueFailed: number;
};
type Enqueue = (run: {
    id: string;
    attempt: number;
}) => Promise<{
    queued: boolean;
    messageId?: string;
}>;
/**
 * Turns due schedule slots into runs, recovers runs that were never queued or whose worker
 * stopped, and hands them to the queue. Safe to call concurrently and repeatedly.
 */
export declare function dispatchDueWorkflows(opts?: {
    now?: Date;
    limit?: number;
    enqueue?: Enqueue;
}): Promise<DispatchResult>;
export type ExecuteResult = {
    state: "ignored";
} | {
    state: "skipped" | "cancelled";
    reason: string;
} | {
    state: "waiting";
} | {
    state: "succeeded";
    result: Record<string, unknown>;
} | {
    state: "retrying";
    error: string;
} | {
    state: "failed";
    error: string;
};
/** Runs one workflow run. Called by the worker; a repeat delivery of a finished run does nothing. */
export declare function executeWorkflowRun(runId: string, opts?: {
    now?: Date;
}): Promise<ExecuteResult>;
/** A person asks for one run now. It goes through the same checks, credits and worker as a scheduled run. */
export declare function requestManualRun(input: {
    teamId: string;
    projectId: string;
    workflowType: string;
    actor: AutomationActor & {
        userId: string;
    };
    now?: Date;
}): Promise<WorkflowRunRow>;
export {};
