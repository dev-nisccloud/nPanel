CREATE TABLE "ai_action" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"action_type" text NOT NULL,
	"status" text NOT NULL,
	"title" text NOT NULL,
	"summary" text,
	"subject_type" text,
	"subject_id" text,
	"payload" jsonb,
	"requested_by_id" text,
	"requested_via" text DEFAULT 'user' NOT NULL,
	"approved_by_id" text,
	"executed_by_id" text,
	"cancelled_by_id" text,
	"idempotency_key" text,
	"scope_hash" text,
	"scope_snapshot" jsonb,
	"estimated_units" integer DEFAULT 0 NOT NULL,
	"cost_unit" text DEFAULT 'none' NOT NULL,
	"credit_cost" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp,
	"result" jsonb,
	"failure_reason" text,
	"verification" jsonb,
	"provider_refs" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"approved_at" timestamp,
	"queued_at" timestamp,
	"executed_at" timestamp,
	"completed_at" timestamp,
	"cancelled_at" timestamp,
	"last_verified_at" timestamp,
	CONSTRAINT "ai_action_status_check" CHECK ("ai_action"."status" IN ('proposed', 'awaiting_approval', 'approved', 'queued', 'executing', 'succeeded', 'failed', 'requires_reconciliation', 'rejected', 'cancelled', 'expired'))
);
--> statement-breakpoint
CREATE TABLE "ai_action_event" (
	"id" text PRIMARY KEY NOT NULL,
	"action_id" text NOT NULL,
	"team_id" text NOT NULL,
	"actor_id" text,
	"actor_kind" text NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"note" text,
	"data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_action_policy" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"action_type" text NOT NULL,
	"mode" text DEFAULT 'manual' NOT NULL,
	"max_per_day" integer,
	"max_recipients_per_action" integer,
	"approval_ttl_hours" integer,
	"updated_by_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ai_action_policy_mode_check" CHECK ("ai_action_policy"."mode" IN ('manual', 'approval', 'separation_of_duties', 'autopilot', 'suspended'))
);
--> statement-breakpoint
CREATE TABLE "ai_action_policy_event" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"action_type" text NOT NULL,
	"actor_id" text,
	"before" jsonb,
	"after" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "nisc_em_email" ADD COLUMN "send_attempted_at" timestamp;
--> statement-breakpoint
-- Rows already SENDING may have reached SES before this column existed. Marking them as
-- attempted makes the dispatcher treat them as uncertain instead of sending them again.
UPDATE "nisc_em_email" SET "send_attempted_at" = now() WHERE "status" = 'SENDING';
--> statement-breakpoint
ALTER TABLE "ai_action" ADD CONSTRAINT "ai_action_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action" ADD CONSTRAINT "ai_action_requested_by_id_user_id_fk" FOREIGN KEY ("requested_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action" ADD CONSTRAINT "ai_action_approved_by_id_user_id_fk" FOREIGN KEY ("approved_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action" ADD CONSTRAINT "ai_action_executed_by_id_user_id_fk" FOREIGN KEY ("executed_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action" ADD CONSTRAINT "ai_action_cancelled_by_id_user_id_fk" FOREIGN KEY ("cancelled_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_event" ADD CONSTRAINT "ai_action_event_action_id_ai_action_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."ai_action"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_event" ADD CONSTRAINT "ai_action_event_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_policy" ADD CONSTRAINT "ai_action_policy_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_policy" ADD CONSTRAINT "ai_action_policy_updated_by_id_user_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_policy_event" ADD CONSTRAINT "ai_action_policy_event_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai_action_policy_event" ADD CONSTRAINT "ai_action_policy_event_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "ai_action_team_id_idx" ON "ai_action" USING btree ("team_id");
--> statement-breakpoint
CREATE INDEX "ai_action_status_idx" ON "ai_action" USING btree ("status");
--> statement-breakpoint
CREATE INDEX "ai_action_action_type_idx" ON "ai_action" USING btree ("action_type");
--> statement-breakpoint
CREATE INDEX "ai_action_subject_idx" ON "ai_action" USING btree ("subject_type","subject_id");
--> statement-breakpoint
CREATE INDEX "ai_action_created_at_idx" ON "ai_action" USING btree ("created_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "ai_action_team_idempotency_idx" ON "ai_action" USING btree ("team_id","idempotency_key") WHERE "ai_action"."idempotency_key" IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "ai_action_open_subject_idx" ON "ai_action" USING btree ("action_type","subject_type","subject_id") WHERE "ai_action"."status" IN ('proposed', 'awaiting_approval', 'approved', 'queued', 'executing', 'requires_reconciliation');
--> statement-breakpoint
CREATE INDEX "ai_action_event_action_id_idx" ON "ai_action_event" USING btree ("action_id");
--> statement-breakpoint
CREATE INDEX "ai_action_event_team_id_idx" ON "ai_action_event" USING btree ("team_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "ai_action_policy_team_action_idx" ON "ai_action_policy" USING btree ("team_id","action_type");
--> statement-breakpoint
CREATE INDEX "ai_action_policy_event_team_id_idx" ON "ai_action_policy_event" USING btree ("team_id");
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "ai_action_block_update"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$
--> statement-breakpoint
CREATE TRIGGER "ai_action_event_no_update" BEFORE UPDATE ON "ai_action_event" FOR EACH ROW EXECUTE FUNCTION "ai_action_block_update"()
--> statement-breakpoint
CREATE TRIGGER "ai_action_policy_event_no_update" BEFORE UPDATE ON "ai_action_policy_event" FOR EACH ROW EXECUTE FUNCTION "ai_action_block_update"()
