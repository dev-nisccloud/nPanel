/**
 * Integration tests for recurring workflows: dispatcher, executor, SEO handlers, fix proposals and
 * the customer procedures, against a local Postgres migrated with packages/db. DataForSEO is a fake
 * fetch and the queue is captured; nothing leaves the machine.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:<pw>@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/workflow-dispatcher.integration.test.ts
 *
 * Skipped when the variable is not set. Refuses any host other than localhost.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";

const url = process.env.AI_ACTION_IT_DATABASE_URL ?? "";
const host = (() => {
  try {
    return new URL(url.replace(/^postgres(ql)?:/, "http:")).hostname;
  } catch {
    return "";
  }
})();
const enabled = ["127.0.0.1", "localhost", "::1"].includes(host);

if (enabled) {
  delete process.env.DATABASE_POOLER_URL;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  Object.assign(process.env, {
    DATABASE_URL: url,
    DB_POOL_MAX: "12",
    NODE_ENV: "test",
    BETTER_AUTH_SECRET: "x".repeat(40),
    BETTER_AUTH_URL: "http://localhost:3000",
    CORS_ORIGIN: "http://localhost:5175",
    GOOGLE_CLIENT_ID: "test",
    GOOGLE_CLIENT_SECRET: "test",
    REPLICATE_API_TOKEN: "test",
    QSTASH_ZEEPO_CANVAS_WORKER_ENDPOINT: "https://example.invalid/worker",
    DATAFORSEO_LOGIN: "it-login",
    DATAFORSEO_PASSWORD: "it-password",
  });
}

const enqueued: Array<{ id: string; attempt: number }> = [];
mock.module("./qstash/workflow-jobs", () => ({
  enqueueWorkflowRun: async (run: { id: string; attempt: number }) => {
    enqueued.push(run);
    return { queued: true, messageId: `msg-${enqueued.length}` };
  },
}));

// ---------------------------------------------------------------------------
// Fake DataForSEO
// ---------------------------------------------------------------------------
type Page = { url: string; status_code: number; onpage_score: number; meta: Record<string, unknown>; checks: Record<string, boolean> };
const provider = {
  calls: [] as string[],
  serpFails: false,
  crawlProgress: "in_progress" as string,
  checks: { title_too_long: 1, no_description: 1 } as Record<string, number>,
  pages: [] as Page[],
  taskSeq: 0,
};
const LONG_TITLE = "Acme Plumbing Nairobi emergency leak repair and blocked drain specialists for homes";
const GOOD_DESCRIPTION = "Leak repair, blocked drains and water heater servicing for homes and small offices across Nairobi.";
function auditPages(fixed: boolean): Page[] {
  return [
    {
      url: "https://acme.example/",
      status_code: 200,
      onpage_score: 70,
      meta: { title: fixed ? "Leak repair in Nairobi | Acme Plumbing" : LONG_TITLE, description: GOOD_DESCRIPTION, htags: { h1: ["Acme Plumbing"] } },
      checks: { title_too_long: !fixed, no_description: false },
    },
    {
      url: "https://acme.example/services",
      status_code: 200,
      onpage_score: 60,
      meta: { title: "Plumbing services in Nairobi | Acme Plumbing", htags: { h1: ["Our services"] } },
      checks: { no_description: true },
    },
  ];
}
function envelope(result: unknown, extra: Record<string, unknown> = {}) {
  return new Response(JSON.stringify({ status_code: 20000, tasks: [{ status_code: 20000, cost: 0.002, result_count: 1, result, ...extra }] }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
const realFetch = globalThis.fetch;
function fakeFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const u = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!u.startsWith("https://api.dataforseo.com")) return realFetch(input, init);
  const path = new URL(u).pathname;
  provider.calls.push(path);
  if (path.startsWith("/v3/serp/")) {
    if (provider.serpFails) return Promise.resolve(new Response(JSON.stringify({ status_message: "upstream down" }), { status: 502 }));
    return Promise.resolve(envelope([{ item_types: ["organic"], items: [{ type: "organic", domain: "acme.example", url: "https://acme.example/", rank_absolute: 4, rank_group: 4 }] }]));
  }
  if (path === "/v3/on_page/task_post") {
    provider.taskSeq += 1;
    return Promise.resolve(envelope(null, { id: `task-${provider.taskSeq}`, status_code: 20100, cost: 0.0125 }));
  }
  if (path.startsWith("/v3/on_page/summary/")) {
    return Promise.resolve(envelope([{ crawl_progress: provider.crawlProgress, page_metrics: { onpage_score: 68, checks: provider.checks } }]));
  }
  if (path === "/v3/on_page/pages") return Promise.resolve(envelope([{ items: provider.pages }]));
  if (path.startsWith("/v3/ai_optimization/")) return Promise.resolve(envelope([{ total_count: 2, items: [{ question: "best plumber nairobi" }, { question: "leak repair" }] }]));
  return Promise.resolve(new Response("{}", { status: 404 }));
}

const suite = enabled ? describe : describe.skip;

let pool: { query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }> };
let svc: typeof import("./workflow-service");
let caller: (user: { id: string; role?: string }) => any;

async function q(text: string, params: unknown[] = []) {
  return pool.query(text, params);
}

let seq = 0;
function id(prefix: string) {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

const USERS = { owner: "wf_owner", member: "wf_member", outsider: "wf_outsider" };
const TEAM = "wf_team";
const OTHER_TEAM = "wf_team2";
const PROJECT = "wf_project";
const OTHER_PROJECT = "wf_project2";
const member = { kind: "user" as const, userId: USERS.member };

async function seedBase() {
  await q(`delete from workflow_run where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from workflow_schedule where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from seo_fix where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from notification where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from seo_suite_vendor_usage where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from seo_suite_project where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from workflow_schedule where subject_id in (select _id from seo_suite_project where created_by_id = any($1))`, [Object.values(USERS)]);
  await q(`delete from seo_suite_project where created_by_id = any($1)`, [Object.values(USERS)]);
  await q(`delete from business_profile where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from nisc_client_subscription where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from team where id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from "user" where id = any($1)`, [Object.values(USERS)]);

  for (const [k, uid] of Object.entries(USERS)) {
    await q(`insert into "user" (id, name, email, email_verified, created_at, updated_at) values ($1, $2, $3, true, now(), now())`, [uid, k, `${uid}@wf.test`]);
  }
  await q(`insert into team (id, name, slug, created_by_id, created_at, updated_at) values ($1, 'WF', 'wf-team', $2, now(), now())`, [TEAM, USERS.owner]);
  await q(`insert into team (id, name, slug, created_by_id, created_at, updated_at) values ($1, 'WF2', 'wf-team2', $2, now(), now())`, [OTHER_TEAM, USERS.outsider]);
  await q(`insert into team_member (id, team_id, user_id, role) values ('wf_tm_owner', $1, $2, 'OWNER'), ('wf_tm_member', $1, $3, 'MEMBER'), ('wf_tm_out', $4, $5, 'OWNER')`, [
    TEAM,
    USERS.owner,
    USERS.member,
    OTHER_TEAM,
    USERS.outsider,
  ]);
  await q(`insert into team_member_permission (id, team_member_id, permission_key, access) values ('wf_tm_member_p', 'wf_tm_member', 'seo.reports', 'write')`);
  await q(`insert into nisc_product (id, name, category, service_type) values ('nisc-seo-reports', 'Ovnia Discover', 'marketing', 'seo') on conflict (id) do nothing`);
  for (const t of [TEAM, OTHER_TEAM]) {
    await q(
      `insert into nisc_client_subscription (id, team_id, product_id, pricing_model, status, subscription_date) values ($1, $2, 'nisc-seo-reports', 'RECURRING', 'ACTIVE', now() - interval '3 days')`,
      [`wf_sub_${t}`, t],
    );
  }
  for (const [pid, t, creator] of [
    [PROJECT, TEAM, USERS.member],
    [OTHER_PROJECT, OTHER_TEAM, USERS.outsider],
  ] as const) {
    await q(
      `insert into seo_suite_project (_id, name, primary_domain, location_code, location_name, language_code, team_id, created_by_id, created_at, updated_at)
       values ($1, 'Acme', 'acme.example', 2404, 'Kenya', 'en', $2, $3, now(), now())`,
      [pid, t, creator],
    );
  }
  await q(`insert into seo_suite_rank_tracker (_id, project_id, location_code, language_code) values ('wf_tracker', $1, 2404, 'en')`, [PROJECT]);
  await q(`insert into seo_suite_rank_keyword (_id, tracker_id, project_id, keyword) values ('wf_kw1', 'wf_tracker', $1, 'plumber nairobi'), ('wf_kw2', 'wf_tracker', $1, 'leak repair')`, [
    PROJECT,
  ]);
  await q(
    `insert into business_profile (id, team_id, business_name, summary, service_areas, services, banned_claims, version)
     values ('wf_bp', $1, 'Acme Plumbing', 'Plumbing in Nairobi.', '["Nairobi"]', '[{"name":"Leak repair"}]', '["24/7 service"]', 2)`,
    [TEAM],
  );
}

async function setCredits(limit: string | null) {
  await q(`delete from nisc_client_subscription_usage where subscription_id = $1`, [`wf_sub_${TEAM}`]);
  if (limit != null) {
    await q(`insert into nisc_client_subscription_usage (id, subscription_id, usage_kind, credits) values ($1, $2, 'seo_data_credits', $3)`, [id("usage"), `wf_sub_${TEAM}`, limit]);
  }
}

async function creditsUsed(): Promise<number> {
  const r = await q(
    `select coalesce(sum((l.metadata->>'amount')::numeric) filter (where l.action in ('SEO_CREDIT_RESERVE', 'SEO_CREDIT_REFUND')), 0)::int n
       from nisc_client_subscription_usage_activity_log l join nisc_client_subscription_usage u on u.id = l.subscription_usage_id
      where u.subscription_id = $1`,
    [`wf_sub_${TEAM}`],
  );
  return r.rows[0].n;
}

async function run(runId: string) {
  return (await q(`select * from workflow_run where id = $1`, [runId])).rows[0];
}
async function schedule(sid: string) {
  return (await q(`select * from workflow_schedule where id = $1`, [sid])).rows[0];
}
async function makeDue(sid: string, minutesAgo = 1) {
  await q(`update workflow_schedule set next_run_at = now() - ($2 || ' minutes')::interval where id = $1`, [sid, String(minutesAgo)]);
}
async function dispatchOne(): Promise<string> {
  const before = enqueued.length;
  await svc.dispatchDueWorkflows();
  expect(enqueued.length).toBeGreaterThan(before);
  return enqueued[enqueued.length - 1]!.id;
}

async function expectError(p: Promise<unknown>, match: string | RegExp) {
  let caught: unknown = null;
  try {
    await p;
  } catch (e) {
    caught = e;
  }
  expect(caught).not.toBeNull();
  const text = `${(caught as { code?: string }).code ?? ""} ${(caught as Error).message}`;
  if (typeof match === "string") expect(text).toContain(match);
  else expect(text).toMatch(match);
}

suite("recurring workflows (local Postgres)", () => {
  beforeAll(async () => {
    globalThis.fetch = fakeFetch as typeof fetch;
    const dbModule = await import("@npanel/db");
    pool = (dbModule.db as unknown as { $client: typeof pool }).$client;
    const [service, trpc, seoRouter] = await Promise.all([import("./workflow-service"), import("../trpc"), import("../routers/seo-suite")]);
    svc = service;
    const factory = trpc.t.createCallerFactory(trpc.router({ seoSuite: seoRouter.seoSuiteRouter }));
    caller = (u) => factory({ session: { user: { id: u.id, role: u.role ?? "CUSTOMER" } }, apiKey: null, ipAddress: "127.0.0.1" } as never);
    await seedBase();
  }, 60_000);

  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  beforeEach(async () => {
    enqueued.length = 0;
    provider.calls.length = 0;
    provider.serpFails = false;
    provider.crawlProgress = "in_progress";
    provider.checks = { title_too_long: 1, no_description: 1 };
    provider.pages = auditPages(false);
    await q(`delete from workflow_run where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
    await q(`delete from workflow_schedule where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
    await q(`delete from seo_fix where team_id = $1`, [TEAM]);
    await q(`delete from notification where team_id = $1`, [TEAM]);
    await q(`delete from seo_suite_audit_run where project_id = $1`, [PROJECT]);
    await q(`delete from seo_suite_alert_event where project_id = $1`, [PROJECT]);
    await q(`update team_member_permission set access = 'write' where id = 'wf_tm_member_p'`);
    await q(`update nisc_client_subscription set status = 'ACTIVE' where id = $1`, [`wf_sub_${TEAM}`]);
    await setCredits("1000");
  }, 30_000);

  test("schedules validate type, cadence and timezone and get a future first run", async () => {
    await expectError(svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.nope", cadence: "weekly", actor: member }), "Unknown workflow");
    await expectError(svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.audit", cadence: "daily", actor: member }), "BAD_REQUEST");
    await expectError(
      svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.audit", cadence: "weekly", timezone: "Mars/Base", actor: member }),
      "timezone",
    );
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    expect(s.nextRunAt!.getTime()).toBeGreaterThan(Date.now());
    const again = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "weekly", actor: member });
    expect(again.id).toBe(s.id);
    expect((await q(`select schedule from seo_suite_rank_tracker where _id = 'wf_tracker'`)).rows[0].schedule).toBe("weekly");
    const events = (await q(`select event from automation_event where subject_id = $1 order by created_at`, [s.id])).rows.map((r) => r.event);
    expect(events).toEqual(["schedule_created", "schedule_updated"]);
  });

  test("concurrent dispatchers create exactly one run per slot and advance the schedule", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    await makeDue(s.id, 60 * 24 * 3 + 5);
    const results = await Promise.all([svc.dispatchDueWorkflows(), svc.dispatchDueWorkflows(), svc.dispatchDueWorkflows()]);
    expect(results.reduce((n, r) => n + r.created, 0)).toBe(1);
    const runs = (await q(`select * from workflow_run where schedule_id = $1`, [s.id])).rows;
    expect(runs.length).toBe(1);
    expect(new Set(enqueued.map((e) => e.id)).size).toBe(1);
    const after = await schedule(s.id);
    expect(new Date(after.next_run_at).getTime()).toBeGreaterThan(Date.now());
    const scheduled = (await q(`select data from automation_event where subject_id = $1 and event = 'run_scheduled'`, [runs[0].id])).rows[0];
    expect(scheduled.data.missed).toBeGreaterThanOrEqual(2);
    expect((await svc.dispatchDueWorkflows()).created).toBe(0);
  });

  test("a scheduled rank run stores results and provider usage without spending credits; a repeat delivery does nothing", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    await makeDue(s.id);
    const runId = await dispatchOne();
    expect((await run(runId)).status).toBe("queued");
    const res = await svc.executeWorkflowRun(runId);
    expect(res.state).toBe("succeeded");
    const r = await run(runId);
    expect(r.status).toBe("succeeded");
    expect(r.result).toEqual({ checked: 2, keywords: 2, failed: 0 });
    expect(r.reserved_units).toBe(0);
    expect(r.estimated_units).toBe(15);
    expect(r.provider_units).toBe(2);
    expect(await creditsUsed()).toBe(0);
    expect((await q(`select count(*)::int n from seo_suite_rank_result where project_id = $1 and rank_absolute = 4`, [PROJECT])).rows[0].n).toBeGreaterThanOrEqual(2);
    expect((await schedule(s.id)).last_run_status).toBe("succeeded");
    const calls = provider.calls.length;
    expect((await svc.executeWorkflowRun(runId)).state).toBe("ignored");
    expect(provider.calls.length).toBe(calls);
  });

  test("a failing provider retries with backoff, then fails, notifies and pauses after repeated failures", async () => {
    provider.serpFails = true;
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    await q(`update workflow_schedule set consecutive_failures = 2 where id = $1`, [s.id]);
    await makeDue(s.id);
    const runId = await dispatchOne();
    const first = await svc.executeWorkflowRun(runId);
    expect(first.state).toBe("retrying");
    let r = await run(runId);
    expect(r.status).toBe("queued");
    expect(new Date(r.next_attempt_at).getTime()).toBeGreaterThan(Date.now() + 4 * 60_000);
    expect((await svc.executeWorkflowRun(runId)).state).toBe("retrying");
    const last = await svc.executeWorkflowRun(runId);
    expect(last.state).toBe("failed");
    r = await run(runId);
    expect(r.status).toBe("failed");
    expect(r.attempt).toBe(3);
    const after = await schedule(s.id);
    expect(after.status).toBe("paused");
    expect(after.consecutive_failures).toBe(3);
    const notes = (await q(`select user_id, title from notification where team_id = $1`, [TEAM])).rows;
    expect(notes.map((n) => n.user_id).sort()).toEqual([USERS.member, USERS.owner].sort());
    expect(notes[0].title).toContain("failed");
  });

  test("a manual run with exhausted credits is skipped and the team is told; a failed manual run returns its credits", async () => {
    await setCredits("10");
    const first = await svc.requestManualRun({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", actor: member });
    expect(await svc.executeWorkflowRun(first.id)).toEqual({ state: "skipped", reason: "credits_exhausted" });
    expect(provider.calls.length).toBe(0);
    expect((await q(`select count(*)::int n from notification where team_id = $1`, [TEAM])).rows[0].n).toBeGreaterThan(0);

    await setCredits("100");
    provider.serpFails = true;
    const second = await svc.requestManualRun({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", actor: member });
    await q(`update workflow_run set max_attempts = 1 where id = $1`, [second.id]);
    expect((await svc.executeWorkflowRun(second.id)).state).toBe("failed");
    expect((await run(second.id)).reserved_units).toBe(15);
    expect(await creditsUsed()).toBe(0);
  });

  test("pausing cancels queued work and stops new runs; resuming picks a fresh slot", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    await makeDue(s.id);
    const runId = await dispatchOne();
    await svc.setScheduleState({ scheduleId: s.id, action: "pause", actor: member, reason: "Holiday" });
    const paused = (await q(`select message from automation_event where subject_id = $1 and event = 'schedule_paused'`, [s.id])).rows[0];
    expect(paused.message).toBe("Rank tracking paused. Holiday");
    expect((await run(runId)).status).toBe("cancelled");
    expect((await svc.executeWorkflowRun(runId)).state).toBe("ignored");
    await makeDue(s.id);
    expect((await svc.dispatchDueWorkflows()).created).toBe(0);
    await expectError(svc.setScheduleState({ scheduleId: s.id, action: "pause", actor: member }), "CONFLICT");
    const resumed = await svc.setScheduleState({ scheduleId: s.id, action: "resume", actor: member });
    expect(resumed.status).toBe("active");
    expect(resumed.nextRunAt!.getTime()).toBeGreaterThan(Date.now());
  });

  test("revoking the creator's permission pauses the schedule; an inactive plan pauses it too", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.rank_check", cadence: "daily", actor: member });
    await makeDue(s.id);
    await q(`update team_member_permission set access = 'read' where id = 'wf_tm_member_p'`);
    const runId = await dispatchOne();
    expect(await svc.executeWorkflowRun(runId)).toEqual({ state: "skipped", reason: "permission_revoked" });
    expect((await schedule(s.id)).status).toBe("paused");
    expect(await creditsUsed()).toBe(0);

    await q(`update team_member_permission set access = 'write' where id = 'wf_tm_member_p'`);
    await svc.setScheduleState({ scheduleId: s.id, action: "resume", actor: member });
    await q(`update nisc_client_subscription set status = 'CANCELLED' where id = $1`, [`wf_sub_${TEAM}`]);
    await makeDue(s.id);
    const second = await dispatchOne();
    expect(await svc.executeWorkflowRun(second)).toEqual({ state: "skipped", reason: "plan_inactive" });
    expect((await schedule(s.id)).status).toBe("paused");
  });

  test("a worker that stops is retried, and times out once attempts are used", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.report", cadence: "monthly", actor: member });
    await makeDue(s.id);
    const runId = await dispatchOne();
    await q(`update workflow_run set status = 'running', attempt = 1, lease_expires_at = now() - interval '1 minute' where id = $1`, [runId]);
    expect((await svc.dispatchDueWorkflows()).requeued).toBe(1);
    expect((await run(runId)).status).toBe("queued");
    await q(`update workflow_run set status = 'running', attempt = 3, lease_expires_at = now() - interval '1 minute' where id = $1`, [runId]);
    expect((await svc.dispatchDueWorkflows()).timedOut).toBe(1);
    expect((await run(runId)).status).toBe("timed_out");
  });

  test("acceptance: scheduled audit waits for the crawl, then stores findings, recommendations and fix proposals; a later audit verifies the fix", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.audit", cadence: "weekly", actor: member });
    await makeDue(s.id);
    const runId = await dispatchOne();

    // Crawl still running: the run waits, nothing is marked complete.
    expect((await svc.executeWorkflowRun(runId)).state).toBe("waiting");
    let r = await run(runId);
    expect(r.status).toBe("waiting");
    const auditRunId = r.result.auditRunId as string;
    expect((await q(`select status from seo_suite_audit_run where _id = $1`, [auditRunId])).rows[0].status).toBe("running");
    expect(await creditsUsed()).toBe(0);

    // The dispatcher picks it up again once the recheck is due.
    await q(`update workflow_run set next_attempt_at = now() - interval '1 second' where id = $1`, [runId]);
    await svc.dispatchDueWorkflows();
    provider.crawlProgress = "finished";
    expect((await svc.executeWorkflowRun(runId)).state).toBe("succeeded");
    r = await run(runId);
    expect(r.status).toBe("succeeded");
    expect(r.result.issues).toBe(2);
    expect(r.result.pages).toBe(2);
    expect(r.result.searchConsole).toBe("not_connected");
    expect(provider.calls.filter((c) => c === "/v3/on_page/task_post").length).toBe(1);
    expect(r.provider_units).toBeGreaterThanOrEqual(3);

    const fixes = (await q(`select * from seo_fix where project_id = $1 order by fix_type`, [PROJECT])).rows;
    const title = fixes.find((f) => f.fix_type === "page_title");
    const desc = fixes.find((f) => f.fix_type === "meta_description");
    expect(title.status).toBe("proposed");
    expect(title.proposed_value.length).toBeLessThanOrEqual(60);
    expect(LONG_TITLE.startsWith(title.proposed_value)).toBe(true);
    expect(title.execution_eligibility).toBe("no_connector");
    expect(desc.status).toBe("needs_input");
    expect(desc.proposed_value).toBeNull();

    const recs = (await q(`select title, evidence, automation_eligibility from seo_suite_recommendation where project_id = $1 and dismissed = 0`, [PROJECT])).rows;
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.some((x) => x.evidence?.sources?.searchConsole?.state === "not_connected")).toBe(true);
    expect(recs.some((x) => x.evidence?.sources?.businessProfile?.state === "present")).toBe(true);

    // Customer actions through the router: banned claim refused, edit accepted, then accept.
    const api = caller({ id: USERS.member });
    await expectError(api.seoSuite.editSeoFixProposal({ fixId: desc.id, proposedValue: "Acme Plumbing offers 24/7 service across Nairobi for leaks and drains." }), "24/7 service");
    const edited = await api.seoSuite.editSeoFixProposal({ fixId: desc.id, proposedValue: "Acme Plumbing repairs leaks, blocked drains and water heaters for homes across Nairobi." });
    expect(edited.status).toBe("proposed");
    expect(edited.proposalSource).toBe("customer");
    const accepted = await api.seoSuite.decideSeoFix({ fixId: title.id, decision: "accept" });
    expect(accepted.status).toBe("accepted");
    const overview = await api.seoSuite.seoWorkspaceOverview({ projectId: PROJECT });
    expect(overview.health?.score).toBe(68);
    expect(overview.fixes.accepted).toBe(1);
    expect(overview.nextRun?.workflowType).toBe("seo.audit");
    const activity = await api.seoSuite.listAutomationActivity({ projectId: PROJECT });
    expect(activity.map((a: { event: string }) => a.event)).toEqual(expect.arrayContaining(["fix_accepted", "fix_edited", "run_succeeded", "schedule_created"]));

    // Next week: the title was changed on the site; the audit confirms it and a new issue is flagged.
    provider.pages = auditPages(true);
    provider.checks = { no_description: 1, no_image_alt: 3 };
    await makeDue(s.id);
    const second = await dispatchOne();
    expect((await svc.executeWorkflowRun(second)).state).toBe("succeeded");
    const verified = (await q(`select status, verification, resolved_by_audit_run_id from seo_fix where id = $1`, [title.id])).rows[0];
    expect(verified.status).toBe("resolved");
    expect(verified.verification.kind).toBe("audit_recheck");
    expect((await run(second)).result.newIssues).toBe(1);
    const alerts = (await q(`select title from seo_suite_alert_event where project_id = $1`, [PROJECT])).rows.map((a) => a.title);
    expect(alerts).toContain("New issue: Images without alt text");
    const latest = await api.seoSuite.getAuditRun({ projectId: PROJECT, auditRunId: (await run(second)).result.auditRunId as string });
    expect(latest.issues.map((i: { title: string }) => i.title).sort()).toEqual(["Images without alt text", "Pages without a meta description"]);
  });

  test("a crawl that never finishes fails at the deadline and returns the credits", async () => {
    const manual = await svc.requestManualRun({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.audit", actor: member });
    const runId = manual.id;
    expect((await svc.executeWorkflowRun(runId)).state).toBe("waiting");
    expect(await creditsUsed()).toBe(10);
    await q(`update workflow_run set deadline_at = now() - interval '1 minute' where id = $1`, [runId]);
    expect((await svc.executeWorkflowRun(runId)).state).toBe("failed");
    const r = await run(runId);
    expect(r.status).toBe("failed");
    expect((await q(`select status from seo_suite_audit_run where _id = $1`, [r.result.auditRunId])).rows[0].status).toBe("failed");
    expect(await creditsUsed()).toBe(0);
  });

  test("manual runs go through the same path and refuse a second open run", async () => {
    const api = caller({ id: USERS.member });
    const r = await api.seoSuite.runWorkflowNow({ projectId: PROJECT, workflowType: "seo.ai_visibility" });
    expect(enqueued.some((e) => e.id === r.id)).toBe(true);
    await expectError(api.seoSuite.runWorkflowNow({ projectId: PROJECT, workflowType: "seo.ai_visibility" }), "already running");
    expect((await svc.executeWorkflowRun(r.id)).state).toBe("succeeded");
    expect((await run(r.id)).result.mentions).toBe(2);
    expect(await creditsUsed()).toBe(10);
  });

  test("other teams cannot see or change this team's schedules, runs or fixes", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.report", cadence: "monthly", actor: member });
    await q(
      `insert into seo_fix (id, team_id, project_id, fix_type, target_url, finding, evidence, status, verification_requirement)
       values ('wf_fix_x', $1, $2, 'page_title', 'https://acme.example/x', 'no_title', '{}', 'needs_input', 'A later audit shows a title.')`,
      [TEAM, PROJECT],
    );
    const outsider = caller({ id: USERS.outsider });
    await expectError(outsider.seoSuite.setWorkflowScheduleState({ scheduleId: s.id, action: "cancel" }), "NOT_FOUND");
    await expectError(outsider.seoSuite.listWorkflowRuns({ projectId: PROJECT }), "NOT_FOUND");
    await expectError(outsider.seoSuite.decideSeoFix({ fixId: "wf_fix_x", decision: "reject" }), "NOT_FOUND");
    await expectError(outsider.seoSuite.upsertWorkflowSchedule({ projectId: PROJECT, workflowType: "seo.audit", cadence: "weekly" }), "NOT_FOUND");
    expect((await schedule(s.id)).status).toBe("active");
    await q(`update team_member_permission set access = 'read' where id = 'wf_tm_member_p'`);
    await expectError(caller({ id: USERS.member }).seoSuite.setWorkflowScheduleState({ scheduleId: s.id, action: "pause" }), "FORBIDDEN");
    expect((await caller({ id: USERS.member }).seoSuite.listWorkflowRuns({ projectId: PROJECT })).length).toBeGreaterThanOrEqual(0);
  });

  test("an alert rule turns off and back on, and other teams cannot change it", async () => {
    await q(`insert into seo_suite_alert_rule (_id, project_id, name, rule_type, config, enabled) values ('wf_rule_1', $1, 'Rank drop', 'rank_drop', '{}', true) on conflict (_id) do update set enabled = true`, [PROJECT]);
    const api = caller({ id: USERS.member });
    const ruleIsOn = async () => (await q(`select enabled from seo_suite_alert_rule where _id = 'wf_rule_1'`)).rows[0].enabled;
    expect(await api.seoSuite.setAlertRuleEnabled({ ruleId: "wf_rule_1", enabled: false })).toEqual({ id: "wf_rule_1", enabled: false });
    expect(await ruleIsOn()).toBe(false);
    expect((await api.seoSuite.listAlertRules({ projectId: PROJECT })).find((r: { id: string }) => r.id === "wf_rule_1")?.enabled).toBe(false);
    expect(await api.seoSuite.setAlertRuleEnabled({ ruleId: "wf_rule_1", enabled: true })).toEqual({ id: "wf_rule_1", enabled: true });
    expect(await ruleIsOn()).toBe(true);
    await expectError(caller({ id: USERS.outsider }).seoSuite.setAlertRuleEnabled({ ruleId: "wf_rule_1", enabled: false }), "NOT_FOUND");
    await expectError(api.seoSuite.setAlertRuleEnabled({ ruleId: "wf_rule_missing", enabled: false }), "NOT_FOUND");
    expect(await ruleIsOn()).toBe(true);
  });

  test("a rank rule alerts once when a keyword falls, and a disabled rule stays quiet", async () => {
    await q(`delete from seo_suite_alert_rule where project_id = $1`, [PROJECT]);
    await q(`delete from seo_suite_rank_result where _id like 'wf_rr_%'`);
    await q(`insert into seo_suite_alert_rule (_id, project_id, name, rule_type, config, enabled) values ('wf_rule_eval', $1, 'Rank drop', 'rank_drop', '{}', true)`, [PROJECT]);
    await q(
      `insert into seo_suite_rank_result (_id, rank_keyword_id, project_id, checked_at, rank_absolute) values
       ('wf_rr_old', 'wf_kw1', $1, now() + interval '1 day', 3),
       ('wf_rr_new', 'wf_kw1', $1, now() + interval '2 days', 14)`,
      [PROJECT],
    );
    const { evaluateProjectAlerts } = await import("./seo-alert-eval");
    expect(await evaluateProjectAlerts(PROJECT)).toEqual({ created: 1 });
    const event = (await q(`select title, message, severity, rule_id from seo_suite_alert_event where rule_id = 'wf_rule_eval'`)).rows[0];
    expect(event.title).toBe("Rank dropped: plumber nairobi");
    expect(event.message).toContain("position 3 to 14");
    expect(event.severity).toBe("critical");
    const notes = (await q(`select user_id, title, link from notification where team_id = $1`, [TEAM])).rows;
    expect(notes.map((n) => n.user_id)).toEqual([USERS.owner]);
    expect(notes[0].link).toContain("tab=reports");
    expect(await evaluateProjectAlerts(PROJECT)).toEqual({ created: 0 });

    await q(`insert into seo_suite_rank_result (_id, rank_keyword_id, project_id, checked_at, rank_absolute) values ('wf_rr_worse', 'wf_kw1', $1, now() + interval '3 days', 20)`, [PROJECT]);
    expect(await evaluateProjectAlerts(PROJECT)).toEqual({ created: 1 });
    await q(`update seo_suite_alert_rule set enabled = false where _id = 'wf_rule_eval'`);
    await q(`insert into seo_suite_rank_result (_id, rank_keyword_id, project_id, checked_at, rank_absolute) values ('wf_rr_off', 'wf_kw1', $1, now() + interval '4 days', 30)`, [PROJECT]);
    expect(await evaluateProjectAlerts(PROJECT)).toEqual({ created: 0 });

    await q(`delete from seo_suite_rank_result where _id like 'wf_rr_%'`);
    await q(`delete from seo_suite_alert_rule where _id = 'wf_rule_eval'`);
    await q(`delete from seo_suite_alert_event where rule_id = 'wf_rule_eval'`);
  });

  test("staff can link a project only to a team that can run its checks", async () => {
    const staff = caller({ id: USERS.member, role: "AGENCY_SUPER_ADMIN" });
    await q(`delete from nisc_client_subscription_usage where id like 'wf_sites_%'`);
    for (const t of [TEAM, OTHER_TEAM]) {
      await q(`insert into nisc_client_subscription_usage (id, subscription_id, usage_kind, credits) values ($1, $2, 'seo_suite_websites', 'unlimited')`, [`wf_sites_${t}`, `wf_sub_${t}`]);
    }
    const created = await staff.seoSuite.createProject({ name: "Loose", primaryDomain: "loose.example" });
    try {
      expect(created.teamId).toBeNull();
      await expectError(caller({ id: USERS.member }).seoSuite.searchTeamsForLink({ search: "wf" }), "Nisc team");
      const found = await staff.seoSuite.searchTeamsForLink({ search: "wf" });
      expect(found.map((t: { id: string }) => t.id).sort()).toEqual([OTHER_TEAM, TEAM].sort());
      expect(found.every((t: { hasSeoPlan: boolean; websitesLimit: number | null }) => t.hasSeoPlan && t.websitesLimit == null)).toBe(true);
      expect(await staff.seoSuite.searchTeamsForLink({ search: "w" })).toEqual([]);

      await q(`update nisc_client_subscription set status = 'CANCELLED' where team_id = $1`, [OTHER_TEAM]);
      await expectError(staff.seoSuite.updateProject({ id: created.id, teamId: OTHER_TEAM }), "no active Ovnia Discover plan");
      await q(`update nisc_client_subscription set status = 'ACTIVE' where team_id = $1`, [OTHER_TEAM]);

      await q(`update nisc_client_subscription_usage set credits = '1' where id = $1`, [`wf_sites_${TEAM}`]);
      await expectError(staff.seoSuite.updateProject({ id: created.id, teamId: TEAM }), "covers 1 website");
      await q(`update nisc_client_subscription_usage set credits = 'unlimited' where id = $1`, [`wf_sites_${TEAM}`]);
      await expectError(staff.seoSuite.createProject({ name: "Dupe", primaryDomain: "acme.example", teamId: TEAM }), "already has a project");

      expect((await staff.seoSuite.updateProject({ id: created.id, teamId: TEAM })).teamId).toBe(TEAM);
      const schedule = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: created.id, workflowType: "seo.report", cadence: "monthly", actor: member });
      await expectError(staff.seoSuite.updateProject({ id: created.id, teamId: OTHER_TEAM }), "Turn off");
      await svc.setScheduleState({ scheduleId: schedule.id, action: "cancel", actor: member });
      expect((await staff.seoSuite.updateProject({ id: created.id, teamId: OTHER_TEAM })).teamId).toBe(OTHER_TEAM);
      const again = await svc.upsertWorkflowSchedule({ teamId: OTHER_TEAM, projectId: created.id, workflowType: "seo.audit", cadence: "weekly", actor: member });
      await expectError(staff.seoSuite.updateProject({ id: created.id, teamId: null }), "Turn off");
      await svc.setScheduleState({ scheduleId: again.id, action: "cancel", actor: member });
      expect((await staff.seoSuite.updateProject({ id: created.id, teamId: null })).teamId).toBeNull();
    } finally {
      await q(`delete from workflow_schedule where subject_id = $1`, [created.id]);
      await staff.seoSuite.archiveProject({ id: created.id }).catch(() => {});
      await q(`delete from nisc_client_subscription_usage where id like 'wf_sites_%'`);
      await q(`update nisc_client_subscription set status = 'ACTIVE' where team_id = $1`, [OTHER_TEAM]);
    }
  });

  test("automation history cannot be edited", async () => {
    const s = await svc.upsertWorkflowSchedule({ teamId: TEAM, projectId: PROJECT, workflowType: "seo.report", cadence: "monthly", actor: member });
    await expectError(q(`update automation_event set message = 'x' where subject_id = $1`, [s.id]), "append-only");
  });
});
