/**
 * Idempotent seed for the Nisc Email Client release channel.
 * No version or file is created. The first build is still uploaded with the deploy key.
 *
 * Run from apps/server:
 *   bun run seed:nisc-email-client
 *
 * apps/server/.env points at the shared database. This script refuses that host
 * unless SEED_CONFIRM_HOST is set to the same hostname.
 */
import dotenv from "dotenv";
import { resolve } from "node:path";

const dotenvPath = process.env.DOTENV_PATH ?? resolve(import.meta.dir, "../../.env");
const urlFromEnvFile = Boolean(process.env.DOTENV_PATH) || !process.env.DATABASE_URL;
if (process.env.DOTENV_PATH) {
	dotenv.config({ path: process.env.DOTENV_PATH, override: true });
} else if (!process.env.DATABASE_URL) {
	dotenv.config({ path: dotenvPath });
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
	console.error("DATABASE_URL is not set.");
	process.exit(1);
}

let host = "";
try {
	host = new URL(databaseUrl.replace(/^postgres(ql)?:/, "http:")).hostname;
} catch {
	host = "";
}

const isLocal = ["localhost", "127.0.0.1", "::1", "postgres"].includes(host);
if (urlFromEnvFile && !isLocal && process.env.SEED_CONFIRM_HOST !== host) {
	console.error(
		`Refusing to seed ${host || "an unparsed host"} read from apps/server/.env. Pass DATABASE_URL explicitly, or set SEED_CONFIRM_HOST to that host after approval.`,
	);
	process.exit(1);
}

const { eq } = await import("@npanel/db");
const { db } = await import("@npanel/db");
const { releaseChannel } = await import("@npanel/db/schema/releases");

const CHANNEL = {
	id: "rel_nisc_email_client",
	slug: "nisc-email-client",
	name: "Nisc Email Client",
} as const;

async function main() {
	console.log(`Seeding ${CHANNEL.name} on ${host || "the database"}…`);
	await db
		.insert(releaseChannel)
		.values({
			id: CHANNEL.id,
			slug: CHANNEL.slug,
			name: CHANNEL.name,
		})
		.onConflictDoUpdate({
			target: releaseChannel.slug,
			set: { name: CHANNEL.name, updatedAt: new Date() },
		});

	const [row] = await db
		.select({
			id: releaseChannel.id,
			slug: releaseChannel.slug,
			name: releaseChannel.name,
		})
		.from(releaseChannel)
		.where(eq(releaseChannel.slug, CHANNEL.slug))
		.limit(1);

	if (!row) {
		throw new Error("The Nisc Email Client channel was not saved.");
	}
	console.log(`  ✓ ${row.name} (${row.slug}, ${row.id})`);
}

main()
	.catch((error) => {
		console.error("Seed failed:", error instanceof Error ? error.message : "seed failed");
		process.exit(1);
	})
	.finally(() => {
		process.exit(0);
	});
