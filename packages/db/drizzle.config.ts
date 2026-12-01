import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load local .env only when DATABASE_URL is not already set (CI / explicit env wins).
const urlFromEnvFile = !process.env.DATABASE_URL;
if (urlFromEnvFile) {
  dotenv.config({ path: "../../apps/server/.env" });
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. In CI, add it as a GitHub secret. Locally, ensure apps/server/.env exists."
  );
}

// push and migrate write to the database; generate and check do not connect. A shared remote
// database picked up from apps/server/.env must be named explicitly before it is changed.
const writesToDatabase = process.argv.some((arg) => arg === "push" || arg === "migrate");
if (urlFromEnvFile && writesToDatabase) {
  let host = "";
  try {
    host = new URL(databaseUrl.replace(/^postgres(ql)?:/, "http:")).hostname;
  } catch {}
  const isLocal = ["localhost", "127.0.0.1", "::1", "postgres"].includes(host);
  if (!isLocal && process.env.MIGRATE_CONFIRM_HOST !== host) {
    throw new Error(
      `Refusing to change ${host || "an unparsed host"} read from apps/server/.env. Pass DATABASE_URL explicitly, or set MIGRATE_CONFIRM_HOST to that host after approval.`
    );
  }
}

export default defineConfig({
  // Single TS entry   avoid loading compiled `*.js` siblings in `src/schema`, which
  // duplicates tables/indexes and breaks `drizzle-kit generate` (e.g. agency_role_permission).
  schema: "./src/schema/index.ts",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
