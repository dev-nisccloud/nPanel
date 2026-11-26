import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import dotenv from "dotenv";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  dotenv.config({ path: resolve(import.meta.dir, "../../../../apps/server/.env") });
}

const sqlText = readFileSync(resolve(import.meta.dir, "../migrations/0082_crm_service_routing.sql"), "utf8");
const statements = sqlText.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean);

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("begin");
  for (const statement of statements) await client.query(statement);
  await client.query("commit");
  const check = await client.query(
    `select table_name, column_name from information_schema.columns
     where (table_name = 'crm_pipeline' and column_name = 'settings')
        or (table_name = 'crm_deal' and column_name = 'npanel_team_id')`,
  );
  console.log(`Applied ${statements.length} statements. Columns now present:`, JSON.stringify(check.rows));
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("Migration 0082 failed and was rolled back:", (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
