import { type DataForSEOUsageContext } from "./dataforseo-client";
export type SeoUsageScope = {
    projectId?: string | null;
    teamId?: string | null;
    userId?: string | null;
    /** Tags each vendor usage row so a workflow run can total what it consumed. */
    workflowRunId?: string | null;
};
export declare function seoUsageWriter(ctx: SeoUsageScope): DataForSEOUsageContext;
export declare function processSeoSuiteRankTracker(input: {
    trackerId: string;
    projectId: string;
    userId?: string;
    workflowRunId?: string;
}): Promise<{
    checked: number;
    keywords: number;
    failed: number;
}>;
/** Starts the vendor crawl for a pending audit run. Idempotent: a run that has a task id is left alone. */
export declare function startSeoSuiteAudit(input: {
    auditRunId: string;
    projectId: string;
    userId?: string;
    teamId?: string | null;
    workflowRunId?: string;
}): Promise<{
    taskId: string;
}>;
/**
 * Reads the crawl result once. Issues and pages are stored, and the run marked completed, only when
 * the vendor reports the crawl finished; otherwise the run stays running and `done` is false.
 */
export declare function collectSeoSuiteAuditResults(input: {
    auditRunId: string;
    projectId: string;
    userId?: string;
    teamId?: string | null;
    workflowRunId?: string;
}): Promise<{
    done: boolean;
    score: number | null;
    issues: number;
    pages: number;
}>;
export declare function markSeoSuiteAuditFailed(auditRunId: string, message: string): Promise<void>;
/** Manual audits: start the crawl and poll briefly; a slow crawl finishes later on refresh. */
export declare function processSeoSuiteAuditRun(input: {
    auditRunId: string;
    projectId: string;
    userId?: string;
}): Promise<{
    ok: boolean;
}>;
/** One AI visibility capture for the project's tracked names, stored as a snapshot. */
export declare function captureAiVisibility(input: {
    project: {
        id: string;
        teamId: string | null;
        primaryDomain: string;
        locationCode: number;
        languageCode: string;
    };
    platform?: "google" | "chat_gpt";
    userId?: string;
    workflowRunId?: string;
}): Promise<{
    snapshotId: string;
    items: unknown;
    mentions: number | null;
}>;
/** Mentions in a stored LLM-mentions payload; null when the shape is not recognised. */
export declare function countMentions(payload: unknown): number | null;
/** Builds and stores a report from stored snapshots only. */
export declare function createSeoReport(input: {
    project: {
        id: string;
        name: string;
        primaryDomain: string;
        locationName: string;
    };
    reportType: string;
    title: string;
    extra?: Record<string, unknown>;
}): Promise<{
    id: string;
    payload: Record<string, unknown>;
}>;
