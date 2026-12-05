import { randomUUID } from "node:crypto";
import { db } from "@npanel/db";
import { automationEvent } from "@npanel/db/schema";
/** Appends one activity entry. The table rejects updates, so history cannot be rewritten. */
export async function recordAutomationEvent(params, executor = db) {
    await executor.insert(automationEvent).values({
        id: randomUUID(),
        teamId: params.teamId,
        subjectType: params.subjectType,
        subjectId: params.subjectId,
        actorId: params.actor.kind === "user" || params.actor.kind === "staff" ? params.actor.userId : null,
        actorKind: params.actor.kind,
        event: params.event,
        message: params.message ?? null,
        data: (params.data ?? null),
        createdAt: new Date(),
    });
}
export function actorFor(user, isStaff) {
    return isStaff ? { kind: "staff", userId: user.id } : { kind: "user", userId: user.id };
}
