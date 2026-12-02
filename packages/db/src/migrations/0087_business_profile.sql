CREATE TABLE "business_profile" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"business_name" text,
	"legal_name" text,
	"summary" text,
	"website_url" text,
	"industry" text,
	"service_areas" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"services" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"audiences" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"voice" text,
	"offers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"approved_claims" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"banned_claims" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"competitors" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"contact_email" text,
	"contact_phone" text,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_by_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "business_profile_version_check" CHECK ("business_profile"."version" >= 1)
);
--> statement-breakpoint
CREATE TABLE "business_profile_event" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"actor_id" text,
	"version" integer NOT NULL,
	"before" jsonb,
	"after" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "business_profile" ADD CONSTRAINT "business_profile_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_profile" ADD CONSTRAINT "business_profile_updated_by_id_user_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_profile_event" ADD CONSTRAINT "business_profile_event_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_profile_event" ADD CONSTRAINT "business_profile_event_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "business_profile_team_id_idx" ON "business_profile" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "business_profile_event_team_id_idx" ON "business_profile_event" USING btree ("team_id");--> statement-breakpoint
CREATE TRIGGER "business_profile_event_no_update" BEFORE UPDATE ON "business_profile_event" FOR EACH ROW EXECUTE FUNCTION "ai_action_block_update"()
