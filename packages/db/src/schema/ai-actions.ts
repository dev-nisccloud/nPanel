import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { team } from "./teams";

/**
 * One record per piece of work proposed for an organisation: who asked, exactly what was approved,
 * who ran it and what the provider reported. Allowed status changes live in ai-action-rules.
 */
export const aiAction = pgTable(
  "ai_action",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    /** e.g. outreach.campaign.send */
    actionType: text("action_type").notNull(),
    status: text("status").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    subjectType: text("subject_type"),
    subjectId: text("subject_id"),
    payload: jsonb("payload"),

    requestedById: text("requested_by_id").references(() => user.id, { onDelete: "set null" }),
    /** user | api_key | agent */
    requestedVia: text("requested_via").notNull().default("user"),
    approvedById: text("approved_by_id").references(() => user.id, { onDelete: "set null" }),
    executedById: text("executed_by_id").references(() => user.id, { onDelete: "set null" }),
    cancelledById: text("cancelled_by_id").references(() => user.id, { onDelete: "set null" }),

    /** Client-supplied key; a repeat request returns the existing action. */
    idempotencyKey: text("idempotency_key"),
    /** sha256 of the approved scope; execution refuses if the subject no longer matches. */
    scopeHash: text("scope_hash"),
    scopeSnapshot: jsonb("scope_snapshot"),
    estimatedUnits: integer("estimated_units").notNull().default(0),
    /** emails | seo_credits | none */
    costUnit: text("cost_unit").notNull().default("none"),
    creditCost: integer("credit_cost").notNull().default(0),
    expiresAt: timestamp("expires_at"),

    result: jsonb("result"),
    failureReason: text("failure_reason"),
    verification: jsonb("verification"),
    providerRefs: jsonb("provider_refs"),
    /** Units the provider reported, next to the estimate the approver saw. */
    actualUnits: integer("actual_units"),
    /** workflow_run that produced or carried out this action, if any. */
    workflowRunId: text("workflow_run_id"),
    /** not_applicable | available | rolled_back | rollback_failed */
    rollbackStatus: text("rollback_status"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    approvedAt: timestamp("approved_at"),
    queuedAt: timestamp("queued_at"),
    executedAt: timestamp("executed_at"),
    completedAt: timestamp("completed_at"),
    cancelledAt: timestamp("cancelled_at"),
    lastVerifiedAt: timestamp("last_verified_at"),
  },
  (table) => [
    index("ai_action_team_id_idx").on(table.teamId),
    index("ai_action_status_idx").on(table.status),
    index("ai_action_action_type_idx").on(table.actionType),
    index("ai_action_subject_idx").on(table.subjectType, table.subjectId),
    index("ai_action_created_at_idx").on(table.createdAt),
    index("ai_action_workflow_run_id_idx").on(table.workflowRunId),
    uniqueIndex("ai_action_team_idempotency_idx")
      .on(table.teamId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    uniqueIndex("ai_action_open_subject_idx")
      .on(table.actionType, table.subjectType, table.subjectId)
      .where(
        sql`${table.status} IN ('proposed', 'awaiting_approval', 'approved', 'queued', 'executing', 'requires_reconciliation')`,
      ),
    check(
      "ai_action_status_check",
      sql`${table.status} IN ('proposed', 'awaiting_approval', 'approved', 'queued', 'executing', 'succeeded', 'failed', 'requires_reconciliation', 'rejected', 'cancelled', 'expired')`,
    ),
  ],
);

/** Append-only history of every status change. Updates are blocked by a trigger in the migration. */
export const aiActionEvent = pgTable(
  "ai_action_event",
  {
    id: text("id").primaryKey(),
    actionId: text("action_id")
      .notNull()
      .references(() => aiAction.id, { onDelete: "cascade" }),
    teamId: text("team_id").notNull(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    /** user | system | worker */
    actorKind: text("actor_kind").notNull(),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    note: text("note"),
    data: jsonb("data"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("ai_action_event_action_id_idx").on(table.actionId),
    index("ai_action_event_team_id_idx").on(table.teamId),
  ],
);

/**
 * Organisation policy per action type. No row means manual self-service.
 * mode: manual | approval | separation_of_duties | autopilot | suspended
 */
export const aiActionPolicy = pgTable(
  "ai_action_policy",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    actionType: text("action_type").notNull(),
    mode: text("mode").notNull().default("manual"),
    maxPerDay: integer("max_per_day"),
    maxRecipientsPerAction: integer("max_recipients_per_action"),
    approvalTtlHours: integer("approval_ttl_hours"),
    updatedById: text("updated_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("ai_action_policy_team_action_idx").on(table.teamId, table.actionType),
    check(
      "ai_action_policy_mode_check",
      sql`${table.mode} IN ('manual', 'approval', 'separation_of_duties', 'autopilot', 'suspended')`,
    ),
  ],
);

/** Append-only history of policy changes. Updates are blocked by a trigger in the migration. */
export const aiActionPolicyEvent = pgTable(
  "ai_action_policy_event",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    actionType: text("action_type").notNull(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    before: jsonb("before"),
    after: jsonb("after").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("ai_action_policy_event_team_id_idx").on(table.teamId)],
);
