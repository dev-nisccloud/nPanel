import type { Context } from "hono";
import { getQStashSigningKeys } from "@npanel/api/lib/qstash/client";
import { processSeoSuiteAuditRun } from "@npanel/api/lib/seo-suite-jobs";
import { verifySignature } from "../../lib/qstash-verify";
import { parseJsonObject } from "../../lib/json-body";

interface Payload {
  auditRunId: string;
  projectId: string;
  userId?: string;
}

export async function handleSeoSuiteAudit(c: Context) {
  const request = c.req.raw;

  try {
    const signingKeys = getQStashSigningKeys();
    await verifySignature(request, {
      currentSigningKey: signingKeys.current ?? undefined,
      nextSigningKey: signingKeys.next ?? undefined,
    });
  } catch {
    return c.json({ error: "Invalid QStash signature" }, 401);
  }

  let body: Payload;
  try {
    body = parseJsonObject(await request.clone().json()) as typeof body;
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  if (!body.auditRunId || !body.projectId) {
    return c.json({ error: "Missing auditRunId or projectId" }, 400);
  }

  const result = await processSeoSuiteAuditRun(body);
  return c.json({ ...result, ok: true });
}
