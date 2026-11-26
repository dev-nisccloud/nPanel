import { resolve } from "node:path";
import dotenv from "dotenv";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  dotenv.config({ path: resolve(import.meta.dir, "../../../../apps/server/.env") });
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  const timings = await pool.query(
    `select path, count(*)::int calls, round(avg(duration_ms))::int avg_ms, max(duration_ms) max_ms
     from api_request_log
     where "timestamp" > now() - interval '4 minutes'
       and (path like 'crm.%' or path like 'notifications.%' or path like 'user.%' or path like 'publicPricing.%')
     group by path order by avg_ms desc limit 25`,
  );
  console.table(timings.rows);
  const sizes = await pool.query(
    `select (select count(*) from notification)::int notifications,
            (select count(*) from api_request_log)::int request_logs`,
  );
  console.log(sizes.rows[0]);
  const indexes = await pool.query(
    `select indexdef from pg_indexes where tablename = 'notification'`,
  );
  console.log(indexes.rows.map((row) => row.indexdef).join("\n"));
} finally {
  await pool.end();
}
