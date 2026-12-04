import { sql } from "drizzle-orm";
import {
	boolean,
	check,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { team } from "./teams";

/**
 * One row is one mailbox granted to one nPanel account.
 * A person can hold many mailboxes. One mailbox can be granted to several people,
 * each with their own set of changes they are allowed to make.
 * The mailbox password is never stored here.
 */
export const mailboxAssignment = pgTable(
	"mailbox_assignment",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		teamId: text("team_id")
			.notNull()
			.references(() => team.id, { onDelete: "cascade" }),
		pleskSiteId: integer("plesk_site_id").notNull(),
		mailName: text("mail_name").notNull(),
		domainName: text("domain_name").notNull(),
		emailAddress: text("email_address").notNull(),
		canPassword: boolean("can_password").default(false).notNull(),
		canForwarding: boolean("can_forwarding").default(false).notNull(),
		canAutoresponder: boolean("can_autoresponder").default(false).notNull(),
		canQuota: boolean("can_quota").default(false).notNull(),
		canOutgoing: boolean("can_outgoing").default(false).notNull(),
		canAliases: boolean("can_aliases").default(false).notNull(),
		canAntivirus: boolean("can_antivirus").default(false).notNull(),
		canDescription: boolean("can_description").default(false).notNull(),
		canMailbox: boolean("can_mailbox").default(false).notNull(),
		assignedById: text("assigned_by_id").references(() => user.id, { onDelete: "set null" }),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("mailbox_assignment_user_site_mail_idx").on(
			table.userId,
			table.pleskSiteId,
			table.mailName,
		),
		index("mailbox_assignment_user_id_idx").on(table.userId),
		index("mailbox_assignment_team_id_idx").on(table.teamId),
		index("mailbox_assignment_site_mail_idx").on(table.pleskSiteId, table.mailName),
		index("mailbox_assignment_email_address_idx").on(table.emailAddress),
		check(
			"mailbox_assignment_mail_name_check",
			sql`${table.mailName} ~ '^[a-z0-9][a-z0-9._+-]{0,63}$'`,
		),
		check(
			"mailbox_assignment_domain_name_check",
			sql`${table.domainName} ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$'`,
		),
		check(
			"mailbox_assignment_address_check",
			sql`${table.emailAddress} = ${table.mailName} || '@' || ${table.domainName}`,
		),
	],
);
