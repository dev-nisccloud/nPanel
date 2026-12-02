-- Idempotent: brings databases created from the migration files in line with the declared schema.
-- 0044 created seo_suite_domain_snapshot with fewer columns than its snapshot records, and 0077 added
-- a CHECK the schema did not declare. Databases that already have these objects are unchanged.
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "organic_traffic" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "organic_keywords" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "pos1_count" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "pos2_3_count" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "pos4_10_count" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "pos11_20_count" integer;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "ranked_keywords" jsonb DEFAULT '[]'::jsonb NOT NULL;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "pages" jsonb DEFAULT '[]'::jsonb NOT NULL;
--> statement-breakpoint
ALTER TABLE "seo_suite_domain_snapshot" ADD COLUMN IF NOT EXISTS "has_data" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "career_opening" ADD CONSTRAINT "career_opening_status_check" CHECK ("career_opening"."status" in ('draft', 'scheduled', 'published', 'closed'));
EXCEPTION
	WHEN duplicate_object THEN null;
END $$;
