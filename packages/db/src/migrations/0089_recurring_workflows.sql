CREATE TABLE "automation_event" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"actor_id" text,
	"actor_kind" text NOT NULL,
	"event" text NOT NULL,
	"message" text,
	"data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seo_fix" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"project_id" text NOT NULL,
	"fix_type" text NOT NULL,
	"target_url" text NOT NULL,
	"target_ref" text DEFAULT '' NOT NULL,
	"source_audit_run_id" text,
	"recommendation_id" text,
	"finding" text NOT NULL,
	"current_value" text,
	"proposed_value" text,
	"proposal_source" text DEFAULT 'rule' NOT NULL,
	"evidence" jsonb NOT NULL,
	"risk" text DEFAULT 'low' NOT NULL,
	"requires_approval" boolean DEFAULT true NOT NULL,
	"execution_eligibility" text DEFAULT 'no_connector' NOT NULL,
	"verification_requirement" text NOT NULL,
	"status" text DEFAULT 'proposed' NOT NULL,
	"business_profile_version" integer,
	"decided_by_id" text,
	"decided_at" timestamp,
	"decision_note" text,
	"ai_action_id" text,
	"verification" jsonb,
	"resolved_by_audit_run_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "seo_fix_type_check" CHECK ("seo_fix"."fix_type" IN ('page_title', 'meta_description', 'image_alt')),
	CONSTRAINT "seo_fix_risk_check" CHECK ("seo_fix"."risk" IN ('low', 'medium', 'high')),
	CONSTRAINT "seo_fix_status_check" CHECK ("seo_fix"."status" IN ('needs_input', 'proposed', 'accepted', 'rejected', 'superseded', 'resolved', 'applied', 'verified', 'rolled_back')),
	CONSTRAINT "seo_fix_execution_check" CHECK ("seo_fix"."execution_eligibility" IN ('no_connector', 'connector_ready', 'not_applicable'))
);
--> statement-breakpoint
CREATE TABLE "workflow_run" (
	"id" text PRIMARY KEY NOT NULL,
	"schedule_id" text,
	"team_id" text NOT NULL,
	"workflow_type" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"scheduled_for" timestamp NOT NULL,
	"trigger" text DEFAULT 'schedule' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempt" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"lease_expires_at" timestamp,
	"next_attempt_at" timestamp,
	"deadline_at" timestamp,
	"skip_reason" text,
	"error" text,
	"result" jsonb,
	"estimated_units" integer DEFAULT 0 NOT NULL,
	"reserved_units" integer DEFAULT 0 NOT NULL,
	"provider_units" integer DEFAULT 0 NOT NULL,
	"provider_cost_estimate" double precision,
	"credit_reservation" jsonb,
	"queue_message_id" text,
	"requested_by_id" text,
	"started_at" timestamp,
	"finished_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "workflow_run_status_check" CHECK ("workflow_run"."status" IN ('pending', 'queued', 'running', 'waiting', 'succeeded', 'failed', 'skipped', 'timed_out', 'cancelled'))
);
--> statement-breakpoint
CREATE TABLE "workflow_schedule" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"workflow_type" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"cadence" text NOT NULL,
	"timezone" text DEFAULT 'Africa/Nairobi' NOT NULL,
	"run_hour" integer DEFAULT 6 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"config" jsonb,
	"next_run_at" timestamp,
	"last_run_at" timestamp,
	"last_run_status" text,
	"consecutive_failures" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"timeout_seconds" integer DEFAULT 900 NOT NULL,
	"created_by_id" text,
	"paused_at" timestamp,
	"paused_by_id" text,
	"pause_reason" text,
	"cancelled_at" timestamp,
	"cancelled_by_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "workflow_schedule_status_check" CHECK ("workflow_schedule"."status" IN ('active', 'paused', 'cancelled')),
	CONSTRAINT "workflow_schedule_cadence_check" CHECK ("workflow_schedule"."cadence" IN ('daily', 'every_3_days', 'weekly', 'monthly')),
	CONSTRAINT "workflow_schedule_run_hour_check" CHECK ("workflow_schedule"."run_hour" BETWEEN 0 AND 23)
);
--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "page_url" text;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "evidence" jsonb;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "business_relevance" text;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "proposed_improvement" text;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "automation_eligibility" text DEFAULT 'manual' NOT NULL;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "status" text DEFAULT 'open' NOT NULL;--> statement-breakpoint
ALTER TABLE "seo_suite_recommendation" ADD COLUMN "source_audit_run_id" text;--> statement-breakpoint
ALTER TABLE "ai_action" ADD COLUMN "actual_units" integer;--> statement-breakpoint
ALTER TABLE "ai_action" ADD COLUMN "workflow_run_id" text;--> statement-breakpoint
ALTER TABLE "ai_action" ADD COLUMN "rollback_status" text;--> statement-breakpoint
ALTER TABLE "automation_event" ADD CONSTRAINT "automation_event_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_event" ADD CONSTRAINT "automation_event_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_project_id_seo_suite_project__id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."seo_suite_project"("_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_source_audit_run_id_seo_suite_audit_run__id_fk" FOREIGN KEY ("source_audit_run_id") REFERENCES "public"."seo_suite_audit_run"("_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_recommendation_id_seo_suite_recommendation__id_fk" FOREIGN KEY ("recommendation_id") REFERENCES "public"."seo_suite_recommendation"("_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_decided_by_id_user_id_fk" FOREIGN KEY ("decided_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_ai_action_id_ai_action_id_fk" FOREIGN KEY ("ai_action_id") REFERENCES "public"."ai_action"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_resolved_by_audit_run_id_seo_suite_audit_run__id_fk" FOREIGN KEY ("resolved_by_audit_run_id") REFERENCES "public"."seo_suite_audit_run"("_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_run" ADD CONSTRAINT "workflow_run_schedule_id_workflow_schedule_id_fk" FOREIGN KEY ("schedule_id") REFERENCES "public"."workflow_schedule"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_run" ADD CONSTRAINT "workflow_run_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_run" ADD CONSTRAINT "workflow_run_requested_by_id_user_id_fk" FOREIGN KEY ("requested_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_schedule" ADD CONSTRAINT "workflow_schedule_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_schedule" ADD CONSTRAINT "workflow_schedule_created_by_id_user_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_schedule" ADD CONSTRAINT "workflow_schedule_paused_by_id_user_id_fk" FOREIGN KEY ("paused_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_schedule" ADD CONSTRAINT "workflow_schedule_cancelled_by_id_user_id_fk" FOREIGN KEY ("cancelled_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "automation_event_team_created_idx" ON "automation_event" USING btree ("team_id","created_at");--> statement-breakpoint
CREATE INDEX "automation_event_subject_idx" ON "automation_event" USING btree ("subject_type","subject_id");--> statement-breakpoint
CREATE INDEX "seo_fix_team_id_idx" ON "seo_fix" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "seo_fix_project_status_idx" ON "seo_fix" USING btree ("project_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "seo_fix_open_target_idx" ON "seo_fix" USING btree ("project_id","fix_type","target_url","target_ref") WHERE "seo_fix"."status" IN ('needs_input', 'proposed', 'accepted');--> statement-breakpoint
CREATE INDEX "workflow_run_team_id_idx" ON "workflow_run" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "workflow_run_subject_idx" ON "workflow_run" USING btree ("subject_type","subject_id");--> statement-breakpoint
CREATE INDEX "workflow_run_status_idx" ON "workflow_run" USING btree ("status","next_attempt_at");--> statement-breakpoint
CREATE UNIQUE INDEX "workflow_run_schedule_slot_idx" ON "workflow_run" USING btree ("schedule_id","scheduled_for") WHERE "workflow_run"."trigger" = 'schedule';--> statement-breakpoint
CREATE INDEX "workflow_schedule_team_id_idx" ON "workflow_schedule" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "workflow_schedule_due_idx" ON "workflow_schedule" USING btree ("status","next_run_at");--> statement-breakpoint
CREATE UNIQUE INDEX "workflow_schedule_open_subject_idx" ON "workflow_schedule" USING btree ("workflow_type","subject_type","subject_id") WHERE "workflow_schedule"."status" <> 'cancelled';--> statement-breakpoint
CREATE INDEX "ai_action_workflow_run_id_idx" ON "ai_action" USING btree ("workflow_run_id");--> statement-breakpoint
CREATE TRIGGER "automation_event_no_update" BEFORE UPDATE ON "automation_event" FOR EACH ROW EXECUTE FUNCTION "ai_action_block_update"();