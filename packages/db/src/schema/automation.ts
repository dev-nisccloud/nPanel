import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { aiAction } from "./ai-actions";
import { user } from "./auth";
import { seoSuiteAuditRun, seoSuiteProject, seoSuiteRecommendation } from "./seo-suite";
import { team } from "./teams";

/**
 * A recurring piece of work an organisation turned on, such as a weekly SEO audit. The dispatcher
 * claims rows whose next_run_at has passed and creates one workflow_run per scheduled slot.
 */
export const workflowSchedule = pgTable(
  "workflow_schedule",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    /** seo.rank_check | seo.audit | seo.ai_visibility | seo.report */
    workflowType: text("workflow_type").notNull(),
    /** e.g. seo_project */
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    /** daily | every_3_days | weekly | monthly */
    cadence: text("cadence").notNull(),
    timezone: text("timezone").notNull().default("Africa/Nairobi"),
    /** Local hour (0-23) in `timezone` when the run is due. */
    runHour: integer("run_hour").notNull().default(6),
    /** active | paused | cancelled */
    status: text("status").notNull().default("active"),
    config: jsonb("config"),
    nextRunAt: timestamp("next_run_at"),
    lastRunAt: timestamp("last_run_at"),
    lastRunStatus: text("last_run_status"),
    consecutiveFailures: integer("consecutive_failures").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    timeoutSeconds: integer("timeout_seconds").notNull().default(900),
    /** The person whose team permission and SEO plan each run is checked against. */
    createdById: text("created_by_id").references(() => user.id, { onDelete: "set null" }),
    pausedAt: timestamp("paused_at"),
    pausedById: text("paused_by_id").references(() => user.id, { onDelete: "set null" }),
    pauseReason: text("pause_reason"),
    cancelledAt: timestamp("cancelled_at"),
    cancelledById: text("cancelled_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("workflow_schedule_team_id_idx").on(table.teamId),
    index("workflow_schedule_due_idx").on(table.status, table.nextRunAt),
    uniqueIndex("workflow_schedule_open_subject_idx")
      .on(table.workflowType, table.subjectType, table.subjectId)
      .where(sql`${table.status} <> 'cancelled'`),
    check("workflow_schedule_status_check", sql`${table.status} IN ('active', 'paused', 'cancelled')`),
    check(
      "workflow_schedule_cadence_check",
      sql`${table.cadence} IN ('daily', 'every_3_days', 'weekly', 'monthly')`,
    ),
    check("workflow_schedule_run_hour_check", sql`${table.runHour} BETWEEN 0 AND 23`),
  ],
);

/**
 * One execution of a schedule. (schedule_id, scheduled_for) is unique, so two dispatcher passes
 * cannot both create the run for the same slot.
 */
export const workflowRun = pgTable(
  "workflow_run",
  {
    id: text("id").primaryKey(),
    scheduleId: text("schedule_id").references(() => workflowSchedule.id, { onDelete: "set null" }),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    workflowType: text("workflow_type").notNull(),
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    scheduledFor: timestamp("scheduled_for").notNull(),
    /** schedule | manual */
    trigger: text("trigger").notNull().default("schedule"),
    /** pending | queued | running | waiting | succeeded | failed | skipped | timed_out | cancelled */
    status: text("status").notNull().default("pending"),
    attempt: integer("attempt").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    /** When a running claim may be taken over; also the re-check time while waiting on a provider. */
    leaseExpiresAt: timestamp("lease_expires_at"),
    nextAttemptAt: timestamp("next_attempt_at"),
    deadlineAt: timestamp("deadline_at"),
    skipReason: text("skip_reason"),
    error: text("error"),
    result: jsonb("result"),
    /** Plan credits reserved before the run, and what the provider usage log recorded. */
    estimatedUnits: integer("estimated_units").notNull().default(0),
    reservedUnits: integer("reserved_units").notNull().default(0),
    providerUnits: integer("provider_units").notNull().default(0),
    providerCostEstimate: doublePrecision("provider_cost_estimate"),
    creditReservation: jsonb("credit_reservation"),
    queueMessageId: text("queue_message_id"),
    requestedById: text("requested_by_id").references(() => user.id, { onDelete: "set null" }),
    startedAt: timestamp("started_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("workflow_run_team_id_idx").on(table.teamId),
    index("workflow_run_subject_idx").on(table.subjectType, table.subjectId),
    index("workflow_run_status_idx").on(table.status, table.nextAttemptAt),
    uniqueIndex("workflow_run_schedule_slot_idx")
      .on(table.scheduleId, table.scheduledFor)
      .where(sql`${table.trigger} = 'schedule'`),
    check(
      "workflow_run_status_check",
      sql`${table.status} IN ('pending', 'queued', 'running', 'waiting', 'succeeded', 'failed', 'skipped', 'timed_out', 'cancelled')`,
    ),
  ],
);

/**
 * Append-only history for schedules, runs and SEO fixes, shown to the organisation as activity.
 * Updates are blocked by a trigger in the migration.
 */
export const automationEvent = pgTable(
  "automation_event",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    /** workflow_schedule | workflow_run | seo_fix */
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    /** user | staff | system | worker */
    actorKind: text("actor_kind").notNull(),
    event: text("event").notNull(),
    message: text("message"),
    data: jsonb("data"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("automation_event_team_created_idx").on(table.teamId, table.createdAt),
    index("automation_event_subject_idx").on(table.subjectType, table.subjectId),
  ],
);

/**
 * A proposed change to one page, built from a stored audit finding. Nothing here writes to a
 * website: execution stays `no_connector` until a connector, executor and verifier exist.
 */
export const seoFix = pgTable(
  "seo_fix",
  {
    id: text("id").primaryKey(),
    teamId: text("team_id")
      .notNull()
      .references(() => team.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => seoSuiteProject.id, { onDelete: "cascade" }),
    /** One of SEO_FIX_TYPES in packages/api/src/lib/seo-fix-rules.ts. */
    fixType: text("fix_type").notNull(),
    targetUrl: text("target_url").notNull(),
    /** For image_alt: the image src. Empty string for page-level fixes. */
    targetRef: text("target_ref").notNull().default(""),
    sourceAuditRunId: text("source_audit_run_id").references(() => seoSuiteAuditRun.id, {
      onDelete: "set null",
    }),
    recommendationId: text("recommendation_id").references(() => seoSuiteRecommendation.id, {
      onDelete: "set null",
    }),
    /** The audit check that raised it, e.g. title_too_long. */
    finding: text("finding").notNull(),
    currentValue: text("current_value"),
    proposedValue: text("proposed_value"),
    /** rule | customer | staff | ai */
    proposalSource: text("proposal_source").notNull().default("rule"),
    evidence: jsonb("evidence").notNull(),
    /** low | medium | high */
    risk: text("risk").notNull().default("low"),
    requiresApproval: boolean("requires_approval").notNull().default(true),
    /** no_connector | connector_ready | not_applicable */
    executionEligibility: text("execution_eligibility").notNull().default("no_connector"),
    verificationRequirement: text("verification_requirement").notNull(),
    /** needs_input | proposed | accepted | rejected | superseded | resolved | applied | verified | rolled_back */
    status: text("status").notNull().default("proposed"),
    businessProfileVersion: integer("business_profile_version"),
    decidedById: text("decided_by_id").references(() => user.id, { onDelete: "set null" }),
    decidedAt: timestamp("decided_at"),
    decisionNote: text("decision_note"),
    /** Filled once an executable action exists for this fix. */
    aiActionId: text("ai_action_id").references(() => aiAction.id, { onDelete: "set null" }),
    verification: jsonb("verification"),
    resolvedByAuditRunId: text("resolved_by_audit_run_id").references(() => seoSuiteAuditRun.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("seo_fix_team_id_idx").on(table.teamId),
    index("seo_fix_project_status_idx").on(table.projectId, table.status),
    uniqueIndex("seo_fix_open_target_idx")
      .on(table.projectId, table.fixType, table.targetUrl, table.targetRef)
      .where(sql`${table.status} IN ('needs_input', 'proposed', 'accepted')`),
    check("seo_fix_type_check", sql`${table.fixType} IN ('page_title', 'meta_description', 'image_alt', 'page_h1', 'redirect', 'internal_link', 'https', 'canonical', 'duplicate_title', 'duplicate_description', 'duplicate_content', 'broken_link', 'redirect_link', 'http_link', 'meta_refresh', 'page_url', 'broken_page', 'duplicate_meta', 'placeholder')`),
    check("seo_fix_risk_check", sql`${table.risk} IN ('low', 'medium', 'high')`),
    check(
      "seo_fix_status_check",
      sql`${table.status} IN ('needs_input', 'proposed', 'accepted', 'rejected', 'superseded', 'resolved', 'applied', 'verified', 'rolled_back')`,
    ),
    check(
      "seo_fix_execution_check",
      sql`${table.executionEligibility} IN ('no_connector', 'connector_ready', 'not_applicable')`,
    ),
  ],
);
