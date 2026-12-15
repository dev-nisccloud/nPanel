CREATE TABLE "release_artifact" (
	"id" text PRIMARY KEY NOT NULL,
	"version_id" text NOT NULL,
	"file_name" text NOT NULL,
	"platform" text NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" text NOT NULL,
	"sha256" text NOT NULL,
	"object_key" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "release_artifact_platform_check" CHECK ("release_artifact"."platform" in ('win', 'mac', 'linux', 'any')),
	CONSTRAINT "release_artifact_sha256_check" CHECK ("release_artifact"."sha256" ~ '^[a-f0-9]{64}$')
);
--> statement-breakpoint
CREATE TABLE "release_channel" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "release_channel_slug_check" CHECK ("release_channel"."slug" ~ '^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$')
);
--> statement-breakpoint
CREATE TABLE "release_version" (
	"id" text PRIMARY KEY NOT NULL,
	"channel_id" text NOT NULL,
	"version" text NOT NULL,
	"notes" text,
	"status" text NOT NULL,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "release_version_semver_check" CHECK ("release_version"."version" ~ '^(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})$'),
	CONSTRAINT "release_version_status_check" CHECK ("release_version"."status" in ('draft', 'published', 'yanked'))
);
--> statement-breakpoint
ALTER TABLE "release_artifact" ADD CONSTRAINT "release_artifact_version_id_release_version_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."release_version"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "release_version" ADD CONSTRAINT "release_version_channel_id_release_channel_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."release_channel"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "release_artifact_version_name_uid" ON "release_artifact" USING btree ("version_id","file_name");--> statement-breakpoint
CREATE UNIQUE INDEX "release_artifact_object_key_uid" ON "release_artifact" USING btree ("object_key");--> statement-breakpoint
CREATE UNIQUE INDEX "release_channel_slug_uid" ON "release_channel" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "release_version_channel_version_uid" ON "release_version" USING btree ("channel_id","version");--> statement-breakpoint
CREATE INDEX "release_version_channel_status_idx" ON "release_version" USING btree ("channel_id","status");