import { jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
/**
 * Latest PageSpeed Insights result per site (desktop + mobile).
 * Served from Postgres until the user manually runs the test again.
 */
export const pagespeedInsightCache = pgTable("pagespeed_insight_cache", {
    id: text("id").primaryKey(),
    /** Normalized site origin, e.g. https://example.com */
    siteUrl: text("site_url").notNull(),
    desktop: jsonb("desktop").$type(),
    mobile: jsonb("mobile").$type(),
    capturedAt: timestamp("captured_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
    uniqueIndex("pagespeed_insight_cache_siteUrl_uidx").on(table.siteUrl),
]);
