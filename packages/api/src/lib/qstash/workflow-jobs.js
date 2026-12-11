import { getQStashClient } from "./client";
export const WORKFLOW_DISPATCH_WORKER_PATH = "/api/workers/workflow-dispatch";
export const WORKFLOW_RUN_WORKER_PATH = "/api/workers/workflow-run";
export const WORKFLOW_DISPATCH_SCHEDULE_ID = "npanel-workflow-dispatch";
/** Every 5 minutes. Due work is found in the database, so a missed tick only delays it. */
export const WORKFLOW_DISPATCH_CRON = "*/5 * * * *";
function isLoopbackUrl(url) {
    try {
        const host = new URL(url).hostname.toLowerCase();
        return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
    }
    catch {
        return false;
    }
}
/** Public origin of the workers service, from a dedicated variable or another worker endpoint. */
export function getWorkflowWorkerOrigin() {
    const candidates = [
        process.env.QSTASH_WORKFLOW_WORKER_ENDPOINT,
        process.env.QSTASH_SEO_SUITE_AUDIT_WORKER_ENDPOINT,
        process.env.QSTASH_SEO_SUITE_RANK_WORKER_ENDPOINT,
        process.env.QSTASH_NISC_ORDER_WORKER_ENDPOINT,
        process.env.QSTASH_SUBSCRIPTION_RENEWAL_REMINDERS_WORKER_ENDPOINT,
    ];
    for (const c of candidates) {
        if (!c)
            continue;
        try {
            const origin = new URL(c).origin;
            if (!isLoopbackUrl(origin))
                return origin;
        }
        catch {
            /* try next */
        }
    }
    return "";
}
export function isWorkflowDispatchEnabled() {
    return process.env.NPANEL_WORKFLOW_DISPATCH_ENABLED?.trim().toLowerCase() === "true";
}
/**
 * Hands one run to the workers service. The deduplication id stops a second publish of the same
 * attempt; the worker's claim stops a second delivery from running it twice.
 */
export async function enqueueWorkflowRun(run) {
    const origin = getWorkflowWorkerOrigin();
    if (!origin || !process.env.QSTASH_TOKEN)
        return { queued: false };
    const result = await getQStashClient().publishJSON({
        url: `${origin}${WORKFLOW_RUN_WORKER_PATH}`,
        body: { runId: run.id },
        deduplicationId: `workflow-run-${run.id}-${run.attempt}-${Math.floor(Date.now() / 60_000)}`,
        retries: 2,
        timeout: 900,
    });
    return { queued: true, messageId: result.messageId };
}
/** Creates or updates the dispatcher schedule. Idempotent through the fixed schedule id. */
export async function ensureWorkflowDispatchSchedule() {
    if (!isWorkflowDispatchEnabled())
        return null;
    const origin = getWorkflowWorkerOrigin();
    if (!origin || !process.env.QSTASH_TOKEN) {
        console.warn("[workflow-dispatch] Skipping schedule ensure: no public worker URL or QSTASH_TOKEN");
        return null;
    }
    const destination = `${origin}${WORKFLOW_DISPATCH_WORKER_PATH}`;
    const result = await getQStashClient().schedules.create({
        destination,
        cron: WORKFLOW_DISPATCH_CRON,
        scheduleId: WORKFLOW_DISPATCH_SCHEDULE_ID,
        body: JSON.stringify({ source: "schedule" }),
        headers: { "Content-Type": "application/json" },
        retries: 1,
        timeout: 300,
    });
    return { scheduleId: result.scheduleId, destination };
}
