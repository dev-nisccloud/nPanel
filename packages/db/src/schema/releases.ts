import { sql } from "drizzle-orm";
import {
	check,
	index,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * One row is one app that ships downloadable builds, such as the email client.
 * A deploy key is required to add a build. A published build can be read without a login.
 */
export const releaseChannel = pgTable(
	"release_channel",
	{
		id: text("id").primaryKey(),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("release_channel_slug_uid").on(table.slug),
		check(
			"release_channel_slug_check",
			sql`${table.slug} ~ '^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$'`,
		),
	],
);

/** draft is hidden. published is the public build. yanked is withdrawn and no longer downloaded. */
export const releaseVersion = pgTable(
	"release_version",
	{
		id: text("id").primaryKey(),
		channelId: text("channel_id")
			.notNull()
			.references(() => releaseChannel.id, { onDelete: "cascade" }),
		version: text("version").notNull(),
		notes: text("notes"),
		status: text("status").notNull(),
		publishedAt: timestamp("published_at"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("release_version_channel_version_uid").on(table.channelId, table.version),
		index("release_version_channel_status_idx").on(table.channelId, table.status),
		check(
			"release_version_semver_check",
			sql`${table.version} ~ '^(0|[1-9][0-9]{0,4})\\.(0|[1-9][0-9]{0,4})\\.(0|[1-9][0-9]{0,4})$'`,
		),
		check(
			"release_version_status_check",
			sql`${table.status} in ('draft', 'published', 'yanked')`,
		),
	],
);

/** A file belonging to one version. The object key is never given to update clients. */
export const releaseArtifact = pgTable(
	"release_artifact",
	{
		id: text("id").primaryKey(),
		versionId: text("version_id")
			.notNull()
			.references(() => releaseVersion.id, { onDelete: "cascade" }),
		fileName: text("file_name").notNull(),
		platform: text("platform").notNull(),
		contentType: text("content_type").notNull(),
		sizeBytes: text("size_bytes").notNull(),
		sha256: text("sha256").notNull(),
		objectKey: text("object_key").notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("release_artifact_version_name_uid").on(table.versionId, table.fileName),
		uniqueIndex("release_artifact_object_key_uid").on(table.objectKey),
		check(
			"release_artifact_platform_check",
			sql`${table.platform} in ('win', 'mac', 'linux', 'any')`,
		),
		check("release_artifact_sha256_check", sql`${table.sha256} ~ '^[a-f0-9]{64}$'`),
	],
);
