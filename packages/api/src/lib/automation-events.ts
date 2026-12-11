import { randomUUID } from "node:crypto";
import { db } from "@npanel/db";
import { automationEvent } from "@npanel/db/schema";

export type AutomationActor =
  | { kind: "user"; userId: string }
  | { kind: "staff"; userId: string }
  | { kind: "system" }
  | { kind: "worker" };

type Executor = Pick<typeof db, "insert">;

/** Appends one activity entry. The table rejects updates, so history cannot be rewritten. */
export async function recordAutomationEvent(
  params: {
    teamId: string;
    subjectType: "workflow_schedule" | "workflow_run" | "seo_fix" | "seo_project";
    subjectId: string;
    actor: AutomationActor;
    event: string;
    message?: string | null;
    data?: unknown;
  },
  executor: Executor = db,
): Promise<void> {
  await executor.insert(automationEvent).values({
    id: randomUUID(),
    teamId: params.teamId,
    subjectType: params.subjectType,
    subjectId: params.subjectId,
    actorId: params.actor.kind === "user" || params.actor.kind === "staff" ? params.actor.userId : null,
    actorKind: params.actor.kind,
    event: params.event,
    message: params.message ?? null,
    data: (params.data ?? null) as never,
    createdAt: new Date(),
  });
}

export function actorFor(user: { id: string; role: string }, isStaff: boolean): AutomationActor {
  return isStaff ? { kind: "staff", userId: user.id } : { kind: "user", userId: user.id };
}
