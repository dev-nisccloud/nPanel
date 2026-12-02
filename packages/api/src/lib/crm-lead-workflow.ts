import { and, db, eq, inArray, isNull, or, sql } from "@npanel/db";
import type { CrmPipelineSettings } from "@npanel/db/schema";
import { crmContact, crmPipeline, crmTask, teamMember, user } from "@npanel/db/schema";

import { AGENCY_USER_ROLES } from "./team-permissions/assert";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Database = typeof db | Tx;

export const FIRST_REPLY_TASK_KIND = "first_reply";
/** Two business hours. */
export const DEFAULT_REPLY_MINUTES = 120;

export function replyMinutesFor(settings: CrmPipelineSettings | null | undefined) {
  const minutes = Number(settings?.replyWithinMinutes);
  return Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : DEFAULT_REPLY_MINUTES;
}

/**
 * Next owner for a new lead in this pipeline, taking turns through the pipeline's owners.
 * Owners who left (no longer staff, or banned) are skipped. Falls back to `fallbackOwnerId`.
 */
export async function pickPipelineOwner(
  database: Database,
  pipelineId: string,
  settings: CrmPipelineSettings,
  fallbackOwnerId: string,
): Promise<string> {
  const configured = (settings.ownerIds ?? []).filter(Boolean);
  if (configured.length === 0) return fallbackOwnerId;

  const active = await database
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        inArray(user.id, configured),
        inArray(user.role, [...AGENCY_USER_ROLES]),
        or(isNull(user.banned), eq(user.banned, false)),
      ),
    );
  const activeIds = new Set(active.map((row) => row.id));
  const owners = configured.filter((id) => activeIds.has(id));
  if (owners.length === 0) return fallbackOwnerId;

  const [turn] = await database
    .update(crmPipeline)
    .set({
      settings: sql`jsonb_set(${crmPipeline.settings}, '{nextOwnerIndex}', to_jsonb(coalesce((${crmPipeline.settings}->>'nextOwnerIndex')::int, 0) + 1))`,
    })
    .where(eq(crmPipeline.id, pipelineId))
    .returning({ next: sql<number>`(${crmPipeline.settings}->>'nextOwnerIndex')::int` });

  const index = ((Number(turn?.next ?? 1) - 1) % owners.length + owners.length) % owners.length;
  return owners[index] ?? fallbackOwnerId;
}

/**
 * The nPanel organisation of a verified customer with this email, if any. Staff accounts are
 * ignored. When the customer belongs to several organisations, the one they own wins.
 */
export async function findNpanelTeamForEmail(database: Database, email: string) {
  const [customer] = await database
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(and(sql`lower(${user.email}) = ${email.trim().toLowerCase()}`, eq(user.emailVerified, true)))
    .limit(1);
  if (!customer || (AGENCY_USER_ROLES as readonly string[]).includes(customer.role ?? "")) return null;

  const memberships = await database
    .select({ teamId: teamMember.teamId, role: teamMember.role })
    .from(teamMember)
    .where(eq(teamMember.userId, customer.id));
  if (memberships.length === 0) return null;

  const owned = memberships.find((row) => row.role === "OWNER");
  return { userId: customer.id, teamId: (owned ?? memberships[0])!.teamId };
}

/** Won or Lost for a stage name; null for open stages. */
export function closeStateForStage(name: string | null | undefined): { isWon: boolean } | null {
  const value = (name ?? "").trim().toLowerCase();
  if (value === "won" || value === "closed won") return { isWon: true };
  if (value === "lost" || value === "closed lost") return { isWon: false };
  return null;
}

/**
 * Mark the first reply as done once a lead leaves its first stage. Also moves a contact that is
 * still "New" to "Contacted".
 */
export async function completeFirstReply(database: Database, dealId: string, contactId: string | null) {
  await database
    .update(crmTask)
    .set({ status: "completed", completedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(crmTask.dealId, dealId),
        inArray(crmTask.status, ["todo", "in_progress"]),
        sql`${crmTask.customFields}->>'kind' = ${FIRST_REPLY_TASK_KIND}`,
      ),
    );
  if (contactId) {
    await database
      .update(crmContact)
      .set({ leadStatus: "Contacted", updatedAt: new Date() })
      .where(and(eq(crmContact.id, contactId), eq(crmContact.leadStatus, "New")));
  }
}
