import { resolve } from "node:path";
import dotenv from "dotenv";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  dotenv.config({ path: resolve(import.meta.dir, "../../../../apps/server/.env") });
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });

async function time(label: string, text: string) {
  const start = performance.now();
  const result = await pool.query(text);
  console.log(`${label}: ${Math.round(performance.now() - start)} ms`, result.rows.length <= 3 ? JSON.stringify(result.rows) : `${result.rows.length} rows`);
}

try {
  for (let i = 0; i < 3; i++) await time(`select 1 #${i + 1}`, "select 1 as ok");
  await time(
    "row counts",
    `select (select count(*) from crm_contact) contacts, (select count(*) from crm_deal) deals,
            (select count(*) from crm_company) companies, (select count(*) from crm_task) tasks,
            (select count(*) from crm_note) notes, (select count(*) from crm_activity_log) logs`,
  );
  await time(
    "columns present",
    `select table_name, column_name from information_schema.columns
     where (table_name = 'crm_pipeline' and column_name = 'settings')
        or (table_name = 'crm_deal' and column_name = 'npanel_team_id')`,
  );
  await time(
    "missing FK indexes on crm tables",
    `select c.conrelid::regclass as table_name, a.attname as column_name
     from pg_constraint c
     join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any(c.conkey)
     where c.contype = 'f' and c.conrelid::regclass::text like 'crm_%'
       and not exists (
         select 1 from pg_index i
         where i.indrelid = c.conrelid and a.attnum = i.indkey[0]
       )`,
  );
} finally {
  await pool.end();
}
