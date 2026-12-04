export declare const WORKFLOW_DISPATCH_WORKER_PATH = "/api/workers/workflow-dispatch";
export declare const WORKFLOW_RUN_WORKER_PATH = "/api/workers/workflow-run";
export declare const WORKFLOW_DISPATCH_SCHEDULE_ID = "npanel-workflow-dispatch";
/** Every 5 minutes. Due work is found in the database, so a missed tick only delays it. */
export declare const WORKFLOW_DISPATCH_CRON = "*/5 * * * *";
/** Public origin of the workers service, from a dedicated variable or another worker endpoint. */
export declare function getWorkflowWorkerOrigin(): string;
export declare function isWorkflowDispatchEnabled(): boolean;
/**
 * Hands one run to the workers service. The deduplication id stops a second publish of the same
 * attempt; the worker's claim stops a second delivery from running it twice.
 */
export declare function enqueueWorkflowRun(run: {
    id: string;
    attempt: number;
}): Promise<{
    queued: boolean;
    messageId?: string;
}>;
/** Creates or updates the dispatcher schedule. Idempotent through the fixed schedule id. */
export declare function ensureWorkflowDispatchSchedule(): Promise<{
    scheduleId: string;
    destination: string;
} | null>;
