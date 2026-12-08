import type { Context } from "hono";
import { getQStashSigningKeys } from "@npanel/api/lib/qstash/client";
import { dispatchDueWorkflows, executeWorkflowRun } from "@npanel/api/lib/workflow-service";
import { verifySignature } from "../../lib/qstash-verify";
import { parseJsonObject } from "../../lib/json-body";

async function verified(request: Request): Promise<boolean> {
  try {
    const signingKeys = getQStashSigningKeys();
    await verifySignature(request, {
      currentSigningKey: signingKeys.current ?? undefined,
      nextSigningKey: signingKeys.next ?? undefined,
    });
    return true;
  } catch {
    return false;
  }
}

export async function handleWorkflowDispatch(c: Context) {
  if (!(await verified(c.req.raw))) return c.json({ error: "Invalid QStash signature" }, 401);
  const result = await dispatchDueWorkflows();
  return c.json({ ok: true, ...result });
}

export async function handleWorkflowRun(c: Context) {
  const request = c.req.raw;
  if (!(await verified(request))) return c.json({ error: "Invalid QStash signature" }, 401);

  let body: { runId?: unknown };
  try {
    body = parseJsonObject(await request.clone().json()) as typeof body;
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }
  if (typeof body.runId !== "string" || !body.runId) return c.json({ error: "Missing runId" }, 400);

  // Failures are recorded on the run and retried by the dispatcher, so the queue gets a 200 either way.
  const result = await executeWorkflowRun(body.runId);
  return c.json({ ok: true, ...result });
}
