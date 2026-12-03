import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { team } from "./teams";
/**
 * One per team: the business facts that Zepo, SEO and Outreach work from. Written only by people
 * (team owner, members with team_settings.business_profile write, agency admins); AI reads it.
 * `version` goes up on every change so actions can record which version they used.
 */
export const businessProfile = pgTable("business_profile", {
    id: text("id").primaryKey(),
    teamId: text("team_id")
        .notNull()
        .references(() => team.id, { onDelete: "cascade" }),
    businessName: text("business_name"),
    legalName: text("legal_name"),
    summary: text("summary"),
    websiteUrl: text("website_url"),
    industry: text("industry"),
    serviceAreas: jsonb("service_areas").$type().default([]).notNull(),
    services: jsonb("services").$type().default([]).notNull(),
    audiences: jsonb("audiences").$type().default([]).notNull(),
    voice: text("voice"),
    offers: jsonb("offers").$type().default([]).notNull(),
    approvedClaims: jsonb("approved_claims").$type().default([]).notNull(),
    bannedClaims: jsonb("banned_claims").$type().default([]).notNull(),
    competitors: jsonb("competitors").$type().default([]).notNull(),
    contactEmail: text("contact_email"),
    contactPhone: text("contact_phone"),
    version: integer("version").default(1).notNull(),
    updatedById: text("updated_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
}, (table) => [
    uniqueIndex("business_profile_team_id_idx").on(table.teamId),
    check("business_profile_version_check", sql `${table.version} >= 1`),
]);
/** Append-only history of profile changes (who, when, before and after). */
export const businessProfileEvent = pgTable("business_profile_event", {
    id: text("id").primaryKey(),
    teamId: text("team_id")
        .notNull()
        .references(() => team.id, { onDelete: "cascade" }),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    version: integer("version").notNull(),
    before: jsonb("before"),
    after: jsonb("after").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [index("business_profile_event_team_id_idx").on(table.teamId)]);
