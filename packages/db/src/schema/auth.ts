import { sealedTextLenient } from "./secret-text";
import { relations, sql } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, index, integer, check } from "drizzle-orm/pg-core";
import { agencyRole } from "./agency-rbac";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  role: text("role").default("CUSTOMER").notNull(),
  agencyRoleId: text("agency_role_id"),
  status: text("status").default("ACTIVE").notNull(),
  lastAccessedTeamId: text("last_accessed_team_id"),
  lastLoginAt: timestamp("last_login_at"),
  image: text("image"),
  displayCurrency: text("display_currency"),
  displayCurrencyUpdatedAt: timestamp("display_currency_updated_at"),

  notificationSoundEnabled: boolean("notification_sound_enabled").default(true),
  browserNotificationsEnabled: boolean("browser_notifications_enabled").default(false),
  notificationSoundVolume: integer("notification_sound_volume").default(100),
  browserNotificationPermission: text("browser_notification_permission").default("default"),
  notificationPreferencesUpdatedAt: timestamp("notification_preferences_updated_at"),

  generalEmailsAccepted: boolean("general_emails_accepted").default(false),
  invoiceEmailsAccepted: boolean("invoice_emails_accepted").default(false),
  supportEmailsAccepted: boolean("support_emails_accepted").default(false),
  productEmailsAccepted: boolean("product_emails_accepted").default(false),
  domainEmailsAccepted: boolean("domain_emails_accepted").default(false),
  affiliateEmailsAccepted: boolean("affiliate_emails_accepted").default(false),
  marketingEmailsAccepted: boolean("marketing_emails_accepted").default(false),
  smsMarketingAccepted: boolean("sms_marketing_accepted").default(false),

  adminNotes: text("admin_notes"),
  howDidYouFindUs: text("how_did_you_find_us"),
  acceptedTermsAndConditions: boolean("accepted_terms_and_conditions"),

  // Better Auth admin plugin fields (ban UI uses our `status` column; these stay unused).
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
}, (table) => [
  index("user_role_idx").on(table.role),
  index("user_agencyRoleId_idx").on(table.agencyRoleId),
  index("user_status_idx").on(table.status),
  index("user_lastAccessedTeamId_idx").on(table.lastAccessedTeamId),
  check("user_display_currency_check", sql`${table.displayCurrency} is null or ${table.displayCurrency} in ('KES', 'USD')`),
]);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Set by Better Auth admin impersonation; ID of the agency actor. */
    impersonatedBy: text("impersonated_by"),
  },
  (table) => [
    index("session_userId_idx").on(table.userId),
    index("session_expires_at_idx").on(table.expiresAt),
  ],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: sealedTextLenient("account.access_token"),
    refreshToken: sealedTextLenient("account.refresh_token"),
    idToken: sealedTextLenient("account.id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  agencyRole: one(agencyRole, {
    fields: [user.agencyRoleId],
    references: [agencyRole.id],
  }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));
