ALTER TABLE "crm_pipeline" ADD COLUMN IF NOT EXISTS "settings" jsonb DEFAULT '{}'::jsonb NOT NULL;
--> statement-breakpoint
ALTER TABLE "crm_deal" ADD COLUMN IF NOT EXISTS "npanel_team_id" text;
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "crm_deal" ADD CONSTRAINT "crm_deal_npanel_team_id_team_id_fk" FOREIGN KEY ("npanel_team_id") REFERENCES "public"."team"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
	WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "crm_deal_npanel_team_id_idx" ON "crm_deal" USING btree ("npanel_team_id");
