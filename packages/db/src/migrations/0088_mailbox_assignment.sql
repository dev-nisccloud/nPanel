CREATE TABLE "mailbox_assignment" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"team_id" text NOT NULL,
	"plesk_site_id" integer NOT NULL,
	"mail_name" text NOT NULL,
	"domain_name" text NOT NULL,
	"email_address" text NOT NULL,
	"can_password" boolean DEFAULT false NOT NULL,
	"can_forwarding" boolean DEFAULT false NOT NULL,
	"can_autoresponder" boolean DEFAULT false NOT NULL,
	"can_quota" boolean DEFAULT false NOT NULL,
	"can_outgoing" boolean DEFAULT false NOT NULL,
	"can_aliases" boolean DEFAULT false NOT NULL,
	"can_antivirus" boolean DEFAULT false NOT NULL,
	"can_description" boolean DEFAULT false NOT NULL,
	"can_mailbox" boolean DEFAULT false NOT NULL,
	"assigned_by_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "mailbox_assignment_mail_name_check" CHECK ("mailbox_assignment"."mail_name" ~ '^[a-z0-9][a-z0-9._+-]{0,63}$'),
	CONSTRAINT "mailbox_assignment_domain_name_check" CHECK ("mailbox_assignment"."domain_name" ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$'),
	CONSTRAINT "mailbox_assignment_address_check" CHECK ("mailbox_assignment"."email_address" = "mailbox_assignment"."mail_name" || '@' || "mailbox_assignment"."domain_name")
);
--> statement-breakpoint
ALTER TABLE "mailbox_assignment" ADD CONSTRAINT "mailbox_assignment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mailbox_assignment" ADD CONSTRAINT "mailbox_assignment_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mailbox_assignment" ADD CONSTRAINT "mailbox_assignment_assigned_by_id_user_id_fk" FOREIGN KEY ("assigned_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "mailbox_assignment_user_site_mail_idx" ON "mailbox_assignment" USING btree ("user_id","plesk_site_id","mail_name");--> statement-breakpoint
CREATE INDEX "mailbox_assignment_user_id_idx" ON "mailbox_assignment" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "mailbox_assignment_team_id_idx" ON "mailbox_assignment" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "mailbox_assignment_site_mail_idx" ON "mailbox_assignment" USING btree ("plesk_site_id","mail_name");--> statement-breakpoint
CREATE INDEX "mailbox_assignment_email_address_idx" ON "mailbox_assignment" USING btree ("email_address");