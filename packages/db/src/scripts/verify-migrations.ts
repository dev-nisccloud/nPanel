/**
 * Migration reconciliation check. Runs only against a local Postgres server:
 *
 *   VERIFY_MIGRATIONS_ADMIN_URL=postgresql://postgres:pw@127.0.0.1:55432/postgres \
 *     bun run src/scripts/verify-migrations.ts
 *
 * Scenarios (each in its own throwaway database):
 *   clean        every migration from an empty database, then a second run must be a no-op
 *   existing     like production: at 0083_sales_service_order_public_share with rows, then upgraded
 *   staging      like the staging database: also ran the CRM routing SQL earlier under the old
 *                0082_crm_service_routing name, then upgraded (0084 must re-run harmlessly)
 *   unrecorded   history rows for 0075-0078 removed (older than the newest row), then upgraded
 *   pushed       SEO snapshot columns already added outside migrations, then upgraded
 * Every scenario must end matching the latest drizzle snapshot exactly.
 */
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const adminUrl = process.env.VERIFY_MIGRATIONS_ADMIN_URL ?? "";
const host = (() => {
  try {
    return new URL(adminUrl.replace(/^postgres(ql)?:/, "http:")).hostname;
  } catch {
    return "";
  }
})();
if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
  console.error("VERIFY_MIGRATIONS_ADMIN_URL must point at a local Postgres server.");
  process.exit(1);
}

const migrationsFolder = resolve(import.meta.dir, "../migrations");
const journal = JSON.parse(readFileSync(join(migrationsFolder, "meta/_journal.json"), "utf8")) as {
  entries: Array<{ idx: number; tag: string; when: number }>;
};
const latestSnapshotFile = readdirSync(join(migrationsFolder, "meta"))
  .filter((f) => f.endsWith("_snapshot.json"))
  .sort()
  .at(-1)!;
const snapshot = JSON.parse(readFileSync(join(migrationsFolder, "meta", latestSnapshotFile), "utf8"));

function dbUrl(name: string) {
  const u = new URL(adminUrl);
  u.pathname = `/${name}`;
  return u.toString();
}

async function admin(sqlText: string) {
  const c = new pg.Client({ connectionString: adminUrl });
  await c.connect();
  try {
    await c.query(sqlText);
  } finally {
    await c.end();
  }
}

async function freshDb(name: string) {
  await admin(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await admin(`CREATE DATABASE "${name}"`);
}

async function withPool<T>(name: string, fn: (pool: pg.Pool) => Promise<T>) {
  const pool = new pg.Pool({ connectionString: dbUrl(name), max: 1 });
  try {
    return await fn(pool);
  } finally {
    await pool.end();
  }
}

/** Copy of the migrations folder whose journal stops at `lastTag`. */
function truncatedFolder(lastTag: string) {
  const dir = mkdtempSync(join(tmpdir(), "npanel-migrations-"));
  cpSync(migrationsFolder, dir, { recursive: true });
  const cut = journal.entries.findIndex((e) => e.tag === lastTag);
  writeFileSync(
    join(dir, "meta/_journal.json"),
    JSON.stringify({ ...journal, entries: journal.entries.slice(0, cut + 1) }),
  );
  return dir;
}

async function runMigrations(name: string, folder = migrationsFolder) {
  await withPool(name, (pool) => migrate(drizzle(pool), { migrationsFolder: folder }));
}

async function historyCount(name: string) {
  return withPool(name, async (pool) => {
    const r = await pool.query("select count(*)::int as n from drizzle.__drizzle_migrations");
    return r.rows[0].n as number;
  });
}

type Problem = string;

/** Postgres truncates identifiers to 63 bytes (NAMEDATALEN - 1). */
const pgName = (name: string) => name.slice(0, 63);

/** Compare live tables, columns, indexes and checks with the latest snapshot. */
async function compareWithSnapshot(name: string): Promise<Problem[]> {
  return withPool(name, async (pool) => {
    const problems: Problem[] = [];
    const cols = await pool.query(
      `select table_name, column_name, is_nullable, udt_name, data_type
         from information_schema.columns where table_schema = 'public'`,
    );
    const live = new Map<string, Map<string, { notNull: boolean; type: string }>>();
    for (const r of cols.rows) {
      if (!live.has(r.table_name)) live.set(r.table_name, new Map());
      live.get(r.table_name)!.set(r.column_name, { notNull: r.is_nullable === "NO", type: r.udt_name });
    }
    const idx = await pool.query(`select indexname from pg_indexes where schemaname = 'public'`);
    const liveIdx = new Set(idx.rows.map((r) => r.indexname as string));
    const chk = await pool.query(
      `select conname from pg_constraint where connamespace = 'public'::regnamespace and contype = 'c'`,
    );
    const liveChecks = new Set(chk.rows.map((r) => r.conname as string));

    const expectedTables = new Set<string>();
    for (const t of Object.values(snapshot.tables) as any[]) {
      if (t.schema && t.schema !== "public" && t.schema !== "") continue;
      expectedTables.add(t.name);
      const liveCols = live.get(t.name);
      if (!liveCols) {
        problems.push(`missing table ${t.name}`);
        continue;
      }
      for (const c of Object.values(t.columns) as any[]) {
        const lc = liveCols.get(c.name);
        if (!lc) problems.push(`missing column ${t.name}.${c.name}`);
        else if (lc.notNull !== Boolean(c.notNull)) problems.push(`nullability differs ${t.name}.${c.name}`);
      }
      for (const lcName of liveCols.keys()) {
        if (!t.columns[lcName]) problems.push(`extra column ${t.name}.${lcName}`);
      }
      for (const i of Object.keys(t.indexes ?? {})) {
        if (!liveIdx.has(pgName(i))) problems.push(`missing index ${i}`);
      }
      for (const c of Object.keys(t.checkConstraints ?? {})) {
        if (!liveChecks.has(pgName(c))) problems.push(`missing check ${c}`);
      }
    }
    for (const lt of live.keys()) {
      if (!expectedTables.has(lt)) problems.push(`extra table ${lt}`);
    }
    return problems;
  });
}

async function seedRepresentativeRows(name: string) {
  await withPool(name, async (pool) => {
    await pool.query(`insert into "user" (id, name, email, email_verified, created_at, updated_at)
      values ('u1', 'Owner', 'owner@example.test', true, now(), now())`);
    await pool.query(`insert into team (id, name, slug, created_by_id, created_at, updated_at)
      values ('t1', 'Team', 'team', 'u1', now(), now())`);
    await pool.query(`insert into career_opening (_id, slug, title, location, employment_type, summary, description, published, status)
      values ('co1', 'role', 'Role', 'Nairobi', 'Full time', 's', 'd', true, 'published')`);
    await pool.query(`insert into career_application (_id, opening_id, opening_title, full_name, email, country_code, country_name, city, heard_from, salary_range, cv_storage_key, cv_file_name, cv_content_type)
      values ('ca1', 'co1', 'Role', 'A', 'a@example.test', 'KE', 'Kenya', 'Nairobi', 'web', '1', 'k', 'cv.pdf', 'application/pdf')`);
    await pool.query(`insert into crm_pipeline (id, name, created_by_id) values ('p1', 'Sales', 'u1')`);
    // Campaign foreign keys are not what this checks, so skip them for these two rows.
    await pool.query(`set session_replication_role = replica`);
    await pool.query(`insert into nisc_em_email (id, campaign_id, to_email, from_email, subject, status, created_at, updated_at) values
      ('e1', 'c1', 'a@example.test', 'b@example.test', 's', 'SENDING', now(), now()),
      ('e2', 'c1', 'c@example.test', 'b@example.test', 's', 'QUEUED', now(), now())`);
    await pool.query(`set session_replication_role = origin`);
  });
}

async function inFlightEmailsMarked(name: string) {
  return withPool(name, async (pool) => {
    const r = await pool.query(`select id from nisc_em_email where send_attempted_at is not null order by id`);
    return r.rows.map((row: { id: string }) => row.id).join(",");
  });
}

async function rowCounts(name: string) {
  return withPool(name, async (pool) => {
    const r = await pool.query(`select
      (select count(*) from career_opening)::int as openings,
      (select count(*) from career_application)::int as applications,
      (select count(*) from crm_pipeline)::int as pipelines`);
    return r.rows[0] as { openings: number; applications: number; pipelines: number };
  });
}

const results: Array<{ scenario: string; ok: boolean; detail: string }> = [];
function record(scenario: string, problems: Problem[], extra = "") {
  results.push({
    scenario,
    ok: problems.length === 0,
    detail: problems.length ? problems.slice(0, 20).join("; ") : `matches ${latestSnapshotFile}${extra}`,
  });
}

const deployedTag = "0083_sales_service_order_public_share";
const atDeployed = truncatedFolder(deployedTag);
const at0074 = journal.entries.find((e) => e.tag.startsWith("0074_"))!;
const at0078 = journal.entries.find((e) => e.tag.startsWith("0078_"))!;
const scenarios = ["verify_clean", "verify_existing", "verify_staging", "verify_unrecorded", "verify_pushed"];

async function upgradeFromDeployed(name: string, prepare?: (pool: pg.Pool) => Promise<unknown>) {
  await freshDb(name);
  await runMigrations(name, atDeployed);
  await seedRepresentativeRows(name);
  if (prepare) await withPool(name, prepare);
  const before = await rowCounts(name);
  await runMigrations(name);
  const after = await rowCounts(name);
  const problems = await compareWithSnapshot(name);
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    problems.push(`rows changed ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
  }
  const marked = await inFlightEmailsMarked(name);
  if (marked !== "e1") problems.push(`send_attempted_at backfill marked [${marked}], expected only the SENDING row`);
  return { problems, after };
}

try {
  // clean
  await freshDb("verify_clean");
  await runMigrations("verify_clean");
  const n1 = await historyCount("verify_clean");
  await runMigrations("verify_clean");
  const n2 = await historyCount("verify_clean");
  const cleanProblems = await compareWithSnapshot("verify_clean");
  if (n1 !== journal.entries.length) cleanProblems.push(`history has ${n1} rows, journal ${journal.entries.length}`);
  if (n1 !== n2) cleanProblems.push(`second run added ${n2 - n1} rows`);
  record("clean", cleanProblems, `, ${n1} history rows, second run no-op`);

  // existing (production-like)
  const existing = await upgradeFromDeployed("verify_existing");
  record("existing", existing.problems, `, rows preserved ${JSON.stringify(existing.after)}, SENDING rows marked attempted`);

  // staging-like: the CRM routing SQL already ran under its old name and date
  const crmSql = readFileSync(join(migrationsFolder, "0084_crm_service_routing.sql"), "utf8");
  const staging = await upgradeFromDeployed("verify_staging", async (pool) => {
    for (const stmt of crmSql.split("--> statement-breakpoint")) if (stmt.trim()) await pool.query(stmt);
    await pool.query(
      "insert into drizzle.__drizzle_migrations (hash, created_at) values ('0082_crm_service_routing (old)', 1795500000000)",
    );
  });
  record("staging", staging.problems, ", CRM routing re-ran without error");

  // unrecorded: older history rows missing while newer ones exist
  const unrecorded = await upgradeFromDeployed("verify_unrecorded", (pool) =>
    pool.query("delete from drizzle.__drizzle_migrations where created_at > $1 and created_at <= $2", [
      at0074.when,
      at0078.when,
    ]),
  );
  record("unrecorded", unrecorded.problems, ", 0075-0078 history gaps ignored safely");

  // pushed
  const pushed = await upgradeFromDeployed("verify_pushed", (pool) =>
    pool.query(`alter table seo_suite_domain_snapshot
      add column organic_traffic integer, add column organic_keywords integer,
      add column pos1_count integer, add column pos2_3_count integer, add column pos4_10_count integer,
      add column pos11_20_count integer, add column ranked_keywords jsonb default '[]'::jsonb not null,
      add column pages jsonb default '[]'::jsonb not null, add column has_data integer default 0 not null`),
  );
  record("pushed", pushed.problems);
} finally {
  rmSync(atDeployed, { recursive: true, force: true });
  for (const n of scenarios) {
    await admin(`DROP DATABASE IF EXISTS "${n}" WITH (FORCE)`).catch(() => {});
  }
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.scenario}: ${r.detail}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
