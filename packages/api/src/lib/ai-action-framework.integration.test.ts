/**
 * Integration tests for the AI action framework and the campaign send path, against a local
 * Postgres migrated with packages/db. QStash and SES are mocked; nothing leaves the machine.
 *
 *   AI_ACTION_IT_DATABASE_URL=postgresql://postgres:pw@127.0.0.1:55432/clean_dev \
 *     bun test src/lib/ai-action-framework.integration.test.ts
 *
 * Skipped when the variable is not set. Refuses any host other than localhost.
 */
import { beforeAll, beforeEach, describe, expect, mock, test } from "bun:test";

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
    QSTASH_ZEEPO_CANVAS_WORKER_ENDPOINT: "https://example.invalid/worker",
    REPLICATE_API_TOKEN: "test",
    NISC_EM_ALLOWANCE_ENFORCEMENT: "enforce",
    // The env package parses once per process; the workflow suite in the same run needs these.
    DATAFORSEO_LOGIN: "it-login",
    DATAFORSEO_PASSWORD: "it-password",
  });
}

const enqueued: Array<{ campaignId: string; scheduledFor: Date | null | undefined }> = [];
let enqueueImpl: () => Promise<{ messageId: string }> = async () => ({ messageId: `msg-${enqueued.length}` });
mock.module("./qstash/nisc-em-dispatch", () => ({
  enqueueNiscEmDispatch: async (campaignId: string, scheduledFor?: Date | null) => {
    enqueued.push({ campaignId, scheduledFor });
    return enqueueImpl();
  },
}));

const sesCalls: string[] = [];
let sesImpl: (to: string) => Promise<{ MessageId?: string }> = async (to) => ({
  MessageId: `ses-${to}-${sesCalls.length}`,
});
mock.module("./ses-client", () => ({
  getSesClient: () => ({}),
  getSesConfigurationSetName: () => undefined,
  sendSesRawEmail: async (_ses: unknown, params: { RawMessage: { Data: Uint8Array | string } }) => {
    const raw = Buffer.from(params.RawMessage.Data as Uint8Array).toString("utf8");
    const to = /^To: (.+)$/m.exec(raw)?.[1]?.trim() ?? "unknown";
    sesCalls.push(to);
    return sesImpl(to);
  },
}));
mock.module("./ses-quota", () => ({
  getSesSendQuotaSnapshot: async () => ({ maxSendRate: 200, max24HourSend: 1_000_000, sentLast24Hours: 0 }),
}));

const suite = enabled ? describe : describe.skip;

let pool: { query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }>; end?: () => Promise<void> };
let mods: {
  service: typeof import("./ai-action-service");
  start: typeof import("./nisc-em-start-dispatch");
  guard: typeof import("./outreach-send-guard");
  dispatcher: typeof import("./nisc-em-dispatcher");
  profile: typeof import("./business-profile-service");
  zepo: typeof import("./zepo-action-proposals");
  ops: typeof import("../routers/zeepo-ai/ops-tools");
  seo: typeof import("./seo-recommendation-refresh");
  caller: (user: { id: string; role?: string }, apiKey?: boolean) => any;
};

async function q(text: string, params: unknown[] = []) {
  return pool.query(text, params);
}

let seq = 0;
function id(prefix: string) {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

const USERS = { owner: "it_owner", member: "it_member", other: "it_other", reader: "it_reader", outsider: "it_outsider" };
const TEAM = "it_team";
const TEAM_SLUG = "it-team";
const OTHER_TEAM = "it_team2";

async function seedBase() {
  await q(`delete from ai_action where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from ai_action_policy where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from nisc_em_campaign where team_id in ($1, $2) or user_id = any($3)`, [TEAM, OTHER_TEAM, Object.values(USERS)]);
  await q(`delete from nisc_em_suppression where team_id = $1 or email like '%@it.test'`, [TEAM]);
  await q(`delete from nisc_em_audience where team_id = $1`, [TEAM]);
  await q(`delete from nisc_client_subscription where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from nisc_em_domain where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from seo_suite_project where created_by_id = any($1) or team_id in ($2, $3)`, [Object.values(USERS), TEAM, OTHER_TEAM]);
  await q(`delete from team where id in ($1, $2)`, [TEAM, OTHER_TEAM]);
  await q(`delete from "user" where id = any($1)`, [Object.values(USERS)]);

  for (const [k, uid] of Object.entries(USERS)) {
    await q(`insert into "user" (id, name, email, email_verified, created_at, updated_at) values ($1, $2, $3, true, now(), now())`, [
      uid,
      k,
      `${k}@it.test`,
    ]);
  }
  await q(`insert into team (id, name, slug, created_by_id, created_at, updated_at) values ($1, 'IT', $2, $3, now(), now())`, [TEAM, TEAM_SLUG, USERS.owner]);
  await q(`insert into team (id, name, slug, created_by_id, created_at, updated_at) values ($1, 'IT2', 'it-team2', $2, now(), now())`, [OTHER_TEAM, USERS.outsider]);
  const members: Array<[string, string, string, string | null]> = [
    ["tm_owner", TEAM, USERS.owner, null],
    ["tm_member", TEAM, USERS.member, "write"],
    ["tm_other", TEAM, USERS.other, "write"],
    ["tm_reader", TEAM, USERS.reader, "read"],
    ["tm_outsider", OTHER_TEAM, USERS.outsider, null],
  ];
  for (const [mid, tid, uid, access] of members) {
    await q(`insert into team_member (id, team_id, user_id, role) values ($1, $2, $3, $4)`, [mid, tid, uid, access ? "MEMBER" : "OWNER"]);
    if (access) {
      await q(`insert into team_member_permission (id, team_member_id, permission_key, access) values ($1, $2, 'email_marketing.campaigns', $3)`, [
        `${mid}_p`,
        mid,
        access,
      ]);
    }
  }
  await q(`insert into nisc_product (id, name, category, service_type) values ('nisc-email-marketing', 'NISC Email Marketing', 'marketing', 'nisc_email_marketing') on conflict (id) do nothing`);
  for (const t of [TEAM, OTHER_TEAM]) {
    await q(`insert into nisc_client_subscription (id, team_id, product_id, pricing_model, status, subscription_date) values ($1, $2, 'nisc-email-marketing', 'RECURRING', 'ACTIVE', now() - interval '3 days')`, [
      `sub_${t}`,
      t,
    ]);
    await q(`insert into nisc_em_domain (id, team_id, domain_name, status, created_at, updated_at) values ($1, $2, 'it.test', 'VERIFIED', now(), now())`, [`dom_${t}`, t]);
  }
}

async function setAllowance(limit: string | null) {
  await q(`delete from nisc_client_subscription_usage where subscription_id = $1`, [`sub_${TEAM}`]);
  if (limit != null) {
    await q(`insert into nisc_client_subscription_usage (id, subscription_id, usage_kind, credits) values ($1, $2, 'nisc_em_emails_monthly', $3)`, [
      id("usage"),
      `sub_${TEAM}`,
      limit,
    ]);
  }
}

async function setPolicy(mode: string, extra: { maxPerDay?: number; maxRecipients?: number } = {}) {
  await q(`delete from ai_action_policy where team_id = $1`, [TEAM]);
  await q(`insert into ai_action_policy (id, team_id, action_type, mode, max_per_day, max_recipients_per_action) values ($1, $2, 'outreach.campaign.send', $3, $4, $5)`, [
    id("pol"),
    TEAM,
    mode,
    extra.maxPerDay ?? null,
    extra.maxRecipients ?? null,
  ]);
}

async function createCampaign(opts: {
  recipients?: number;
  emails?: string[];
  creator?: string;
  team?: string;
  status?: string;
  scheduledAt?: Date | null;
  fromEmail?: string;
  domainId?: string | null;
} = {}) {
  const cid = id("camp");
  const team = opts.team ?? TEAM;
  await q(
    `insert into nisc_em_campaign (id, team_id, user_id, domain_id, name, subject, from_email, html_content, status, scheduled_at, created_at, updated_at)
     values ($1, $2, $3, $4, 'Campaign', 'Subject', $5, '<p>Hi</p>', $6, $7, now(), now())`,
    [cid, team, opts.creator ?? USERS.member, opts.domainId === undefined ? `dom_${team}` : opts.domainId, opts.fromEmail ?? "news@it.test", opts.status ?? "DRAFT", opts.scheduledAt ?? null],
  );
  const emails = opts.emails ?? Array.from({ length: opts.recipients ?? 3 }, (_, i) => `r${i}_${cid}@it.test`);
  for (const e of emails) {
    await q(`insert into nisc_em_email (id, campaign_id, to_email, from_email, subject, status, created_at, updated_at) values ($1, $2, $3, 'news@it.test', 'Subject', 'QUEUED', now(), now())`, [
      id("em"),
      cid,
      e,
    ]);
  }
  await q(`update nisc_em_campaign set total_recipients = $2 where id = $1`, [cid, emails.length]);
  return cid;
}

async function campaignStatus(cid: string) {
  return (await q(`select status from nisc_em_campaign where id = $1`, [cid])).rows[0]?.status as string;
}
async function emailStatuses(cid: string) {
  const r = await q(`select status, count(*)::int n from nisc_em_email where campaign_id = $1 group by status`, [cid]);
  return Object.fromEntries(r.rows.map((x) => [x.status, x.n])) as Record<string, number>;
}
async function actionStatus(aid: string) {
  return (await q(`select status from ai_action where id = $1`, [aid])).rows[0]?.status as string;
}

async function propose(cid: string, userId = USERS.member, key?: string) {
  return mods.service.proposeCampaignSend({
    teamId: TEAM,
    campaignId: cid,
    actor: { kind: "user", userId },
    requestedVia: "user",
    idempotencyKey: key ?? null,
  });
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

suite("AI action framework (local Postgres)", () => {
  beforeAll(async () => {
    const dbModule = await import("@npanel/db");
    pool = (dbModule.db as unknown as { $client: typeof pool }).$client;
    const [service, start, guard, dispatcher, trpc, aiRouter, campaignsRouter, profile, profileRouter] = await Promise.all([
      import("./ai-action-service"),
      import("./nisc-em-start-dispatch"),
      import("./outreach-send-guard"),
      import("./nisc-em-dispatcher"),
      import("../trpc"),
      import("../routers/ai-actions"),
      import("../routers/nisc-email-marketing/campaigns"),
      import("./business-profile-service"),
      import("../routers/business-profile"),
    ]);
    const [zepo, ops, seo] = await Promise.all([
      import("./zepo-action-proposals"),
      import("../routers/zeepo-ai/ops-tools"),
      import("./seo-recommendation-refresh"),
    ]);
    const appRouter = trpc.router({
      aiActions: aiRouter.aiActionsRouter,
      businessProfile: profileRouter.businessProfileRouter,
      niscEmailMarketing: trpc.router({ campaigns: campaignsRouter.niscEmailMarketingCampaignsRouter }),
    });
    const factory = trpc.t.createCallerFactory(appRouter);
    mods = {
      service,
      start,
      guard,
      dispatcher,
      profile,
      zepo,
      ops,
      seo,
      caller: (user, apiKey = false) =>
        factory({
          session: { user: { id: user.id, role: user.role ?? "CUSTOMER" } },
          apiKey: apiKey ? { id: "key1", permissions: ["*"] } : null,
          ipAddress: "127.0.0.1",
        } as never),
    };
    await seedBase();
  }, 60_000);

  beforeEach(async () => {
    enqueued.length = 0;
    sesCalls.length = 0;
    enqueueImpl = async () => ({ messageId: `msg-${enqueued.length}` });
    sesImpl = async (to) => ({ MessageId: `ses-${to}-${sesCalls.length}-${Math.random().toString(36).slice(2)}` });
    await q(`delete from ai_action where team_id in ($1, $2)`, [TEAM, OTHER_TEAM]);
    await q(`delete from ai_action_policy where team_id = $1`, [TEAM]);
    await q(`update team_member_permission set access = 'write' where id in ('tm_member_p', 'tm_other_p')`);
    await setAllowance(null);
  }, 30_000);

  // ---------------------------------------------------------------------------
  describe("database guarantees", () => {
    test("action history is append-only and statuses are constrained", async () => {
      const cid = await createCampaign();
      const action = await propose(cid);
      await expectError(q(`update ai_action_event set note = 'x' where action_id = $1`, [action.id]), "append-only");
      await expectError(q(`update ai_action set status = 'done' where id = $1`, [action.id]), "ai_action_status_check");
      await expectError(
        q(`insert into ai_action (id, team_id, action_type, status, title, subject_type, subject_id) values ('dup', $1, 'outreach.campaign.send', 'approved', 't', 'campaign', $2)`, [TEAM, cid]),
        "ai_action_open_subject_idx",
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe("authorization", () => {
    test("another organization cannot see or approve the request", async () => {
      const action = await propose(await createCampaign());
      const outsider = mods.caller({ id: USERS.outsider });
      await expectError(outsider.aiActions.approve({ id: action.id }), "NOT_FOUND");
      await expectError(outsider.aiActions.list({ teamSlug: TEAM_SLUG }), "NOT_FOUND");
      expect(await actionStatus(action.id)).toBe("awaiting_approval");
    });

    test("a read-only member cannot approve or execute", async () => {
      const action = await propose(await createCampaign());
      const reader = mods.caller({ id: USERS.reader });
      await expectError(reader.aiActions.approve({ id: action.id }), "FORBIDDEN");
      await expectError(reader.aiActions.execute({ id: action.id }), "FORBIDDEN");
    });

    test("API keys cannot approve, execute or change policy even with a wildcard", async () => {
      const action = await propose(await createCampaign());
      const key = mods.caller({ id: USERS.owner }, true);
      await expectError(key.aiActions.approve({ id: action.id }), "FORBIDDEN");
      await expectError(key.aiActions.execute({ id: action.id }), "FORBIDDEN");
      await expectError(
        key.aiActions.setPolicy({ teamSlug: TEAM_SLUG, mode: "manual", maxPerDay: null, maxRecipientsPerAction: null, approvalTtlHours: null }),
        "FORBIDDEN",
      );
    });

    test("only the owner changes policy; autopilot cannot be selected; changes are logged", async () => {
      const input = { teamSlug: TEAM_SLUG, maxPerDay: null, maxRecipientsPerAction: null, approvalTtlHours: null };
      await expectError(mods.caller({ id: USERS.member }).aiActions.setPolicy({ ...input, mode: "manual" }), "FORBIDDEN");
      await expectError(mods.caller({ id: USERS.owner }).aiActions.setPolicy({ ...input, mode: "autopilot" }), "BAD_REQUEST");
      const saved = await mods.caller({ id: USERS.owner }).aiActions.setPolicy({ ...input, mode: "approval" });
      expect(saved.mode).toBe("approval");
      const log = await q(`select actor_id, after->>'mode' as mode from ai_action_policy_event where team_id = $1 order by created_at desc limit 1`, [TEAM]);
      expect(log.rows[0]).toEqual({ actor_id: USERS.owner, mode: "approval" });
    });

    test("approval policy blocks the manual Send button and the API path", async () => {
      await setPolicy("approval");
      const cid = await createCampaign();
      await expectError(mods.caller({ id: USERS.member }).niscEmailMarketing.campaigns.send({ id: cid, immediate: true }), "requires approval");
      await expectError(mods.caller({ id: USERS.member }, true).niscEmailMarketing.campaigns.send({ id: cid, immediate: true }), "requires approval");
      expect(await campaignStatus(cid)).toBe("DRAFT");
      expect(enqueued.length).toBe(0);
    });

    test("separation of duties needs a different approver than requester or creator", async () => {
      await setPolicy("separation_of_duties");
      const cid = await createCampaign({ creator: USERS.member });
      const action = await propose(cid, USERS.member);
      await expectError(mods.caller({ id: USERS.member }).aiActions.approve({ id: action.id }), "Someone other than");
      const approved = await mods.caller({ id: USERS.other }).aiActions.approve({ id: action.id });
      expect(approved.status).toBe("approved");
    });

    test("a revoked permission stops approval and manual sending", async () => {
      const cid = await createCampaign({ creator: USERS.member });
      const action = await propose(cid, USERS.other);
      await q(`update team_member_permission set access = 'read' where id = 'tm_member_p'`);
      await expectError(mods.caller({ id: USERS.member }).aiActions.approve({ id: action.id }), "FORBIDDEN");
      await expectError(mods.caller({ id: USERS.member }).niscEmailMarketing.campaigns.send({ id: cid, immediate: true }), "FORBIDDEN");
    });

    test("a suspended organization cannot request, run or let the worker send", async () => {
      const cid = await createCampaign();
      const action = await propose(cid);
      await mods.service.approveAction({ id: action.id, approverId: USERS.other });
      await setPolicy("suspended");
      await expectError(propose(await createCampaign()), "suspended");
      await expectError(mods.service.executeAction({ id: action.id, executorId: USERS.other, sendNow: true }), "suspended");
      expect(await actionStatus(action.id)).toBe("failed");
      await q(`update nisc_em_campaign set status = 'SENDING' where id = $1`, [cid]);
      const run = await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      expect(run.result).toMatchObject({ ran: false, reason: "POLICY_BLOCKED" });
      expect(sesCalls.length).toBe(0);
    });

    test("moving the campaign to another organization invalidates the approval", async () => {
      const cid = await createCampaign();
      const action = await propose(cid);
      await mods.service.approveAction({ id: action.id, approverId: USERS.other });
      await q(`update nisc_em_campaign set team_id = $2, domain_id = $3 where id = $1`, [cid, OTHER_TEAM, `dom_${OTHER_TEAM}`]);
      await expectError(mods.service.executeAction({ id: action.id, executorId: USERS.other, sendNow: true }), "changed after it was approved");
      expect(await campaignStatus(cid)).toBe("DRAFT");
      expect(enqueued.length).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  describe("lifecycle", () => {
    test("approve then execute queues one dispatch and records who did what", async () => {
      const cid = await createCampaign();
      const action = await propose(cid, USERS.member);
      await mods.service.approveAction({ id: action.id, approverId: USERS.other });
      const ran = await mods.service.executeAction({ id: action.id, executorId: USERS.owner, sendNow: true });
      expect(ran.status).toBe("queued");
      expect(enqueued).toHaveLength(1);
      expect(await campaignStatus(cid)).toBe("SENDING");
      const row = (await q(`select requested_by_id, approved_by_id, executed_by_id, provider_refs from ai_action where id = $1`, [action.id])).rows[0];
      expect(row).toMatchObject({ requested_by_id: USERS.member, approved_by_id: USERS.other, executed_by_id: USERS.owner });
      expect(row.provider_refs.qstashMessageId).toBeTruthy();
      const events = (await q(`select to_status from ai_action_event where action_id = $1 order by created_at`, [action.id])).rows.map((r) => r.to_status);
      expect(events).toEqual(["awaiting_approval", "approved", "queued"]);
    });

    test("reject and cancel close the request", async () => {
      const a = await propose(await createCampaign());
      expect((await mods.service.rejectAction({ id: a.id, userId: USERS.other, reason: "no" })).status).toBe("rejected");
      const b = await propose(await createCampaign());
      expect((await mods.service.cancelAction({ id: b.id, userId: USERS.member })).status).toBe("cancelled");
    });

    test("cancelling a queued scheduled send cancels the campaign", async () => {
      const cid = await createCampaign({ status: "SCHEDULED", scheduledAt: new Date(Date.now() + 86_400_000) });
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      const queued = await mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: false });
      expect(queued.status).toBe("queued");
      expect(await campaignStatus(cid)).toBe("SCHEDULED");
      expect((await mods.service.cancelAction({ id: a.id, userId: USERS.member })).status).toBe("cancelled");
      expect(await campaignStatus(cid)).toBe("CANCELLED");
    });

    test("an expired request cannot be approved", async () => {
      const a = await propose(await createCampaign());
      await q(`update ai_action set expires_at = now() - interval '1 minute' where id = $1`, [a.id]);
      await expectError(mods.service.approveAction({ id: a.id, approverId: USERS.other }), "expired");
      expect(await actionStatus(a.id)).toBe("expired");
    });

    test("invalid transitions are refused", async () => {
      const a = await propose(await createCampaign());
      await expectError(mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true }), "awaiting approval");
      await mods.service.rejectAction({ id: a.id, userId: USERS.other });
      await expectError(mods.service.approveAction({ id: a.id, approverId: USERS.other }), "rejected");
    });

    test("editing the campaign after approval blocks execution", async () => {
      const cid = await createCampaign();
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      await q(`update nisc_em_campaign set subject = 'Changed' where id = $1`, [cid]);
      await expectError(mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true }), "changed after it was approved");
      expect(await actionStatus(a.id)).toBe("failed");
      expect(await campaignStatus(cid)).toBe("DRAFT");
    });

    test("editing before approval cancels the stale request", async () => {
      const cid = await createCampaign();
      const a = await propose(cid);
      await q(`insert into nisc_em_email (id, campaign_id, to_email, from_email, subject, status, created_at, updated_at) values ($1, $2, 'extra@it.test', 'news@it.test', 'S', 'QUEUED', now(), now())`, [id("em"), cid]);
      await expectError(mods.service.approveAction({ id: a.id, approverId: USERS.other }), "changed after this request");
      expect(await actionStatus(a.id)).toBe("cancelled");
    });

    test("a repeated request with the same key returns the same action", async () => {
      const cid = await createCampaign();
      const first = await propose(cid, USERS.member, "key-abcdefgh");
      const again = await propose(cid, USERS.member, "key-abcdefgh");
      expect(again.id).toBe(first.id);
      await expectError(propose(cid, USERS.member), "already has an open send request");
    });
  });

  // ---------------------------------------------------------------------------
  describe("concurrency", () => {
    test("two executors on one approval start one dispatch", async () => {
      const cid = await createCampaign();
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      await Promise.allSettled([
        mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true }),
        mods.service.executeAction({ id: a.id, executorId: USERS.owner, sendNow: true }),
      ]);
      expect(enqueued).toHaveLength(1);
      expect(await actionStatus(a.id)).toBe("queued");
    });

    test("ten concurrent Send clicks start one dispatch", async () => {
      const cid = await createCampaign();
      const results = await Promise.all(
        Array.from({ length: 10 }, () => mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" })),
      );
      expect(results.filter((r) => r.started)).toHaveLength(1);
      expect(enqueued).toHaveLength(1);
    });

    test("manual Send racing an approved execution starts one dispatch", async () => {
      const cid = await createCampaign();
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      await Promise.allSettled([
        mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" }),
        mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true }),
      ]);
      expect(enqueued).toHaveLength(1);
      expect(["queued", "failed"]).toContain(await actionStatus(a.id));
    });

    test("scheduled Send racing Send now starts one sending dispatch", async () => {
      const cid = await createCampaign({ status: "SCHEDULED", scheduledAt: new Date(Date.now() + 3_600_000) });
      await Promise.all([
        mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: false, channel: "manual" }),
        mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" }),
      ]);
      const immediate = enqueued.filter((e) => !e.scheduledFor);
      expect(immediate.length).toBeLessThanOrEqual(1);
      expect(["SENDING", "SCHEDULED"]).toContain(await campaignStatus(cid));
    });

    test("two concurrent worker runs send each recipient once", async () => {
      const cid = await createCampaign({ recipients: 12 });
      await mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" });
      await Promise.all([
        mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 5000 }),
        mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 5000 }),
      ]);
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 5000 });
      expect(sesCalls).toHaveLength(12);
      expect(new Set(sesCalls).size).toBe(12);
      expect(await emailStatuses(cid)).toEqual({ SENT: 12 });
    });

    test("concurrent sends cannot overspend the monthly allowance", async () => {
      await q(`delete from nisc_em_campaign where team_id = $1`, [TEAM]);
      await setAllowance("10");
      const c1 = await createCampaign({ recipients: 6 });
      const c2 = await createCampaign({ recipients: 6 });
      const results = await Promise.allSettled([
        mods.start.startNiscCampaignDispatch({ campaignId: c1, immediate: true, channel: "manual" }),
        mods.start.startNiscCampaignDispatch({ campaignId: c2, immediate: true, channel: "manual" }),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
      expect(rejected.reason.code).toBe("ALLOWANCE_EXCEEDED");
    });

    test("warn mode starts an over-allowance send and reports it", async () => {
      await q(`delete from nisc_em_campaign where team_id = $1`, [TEAM]);
      await setAllowance("2");
      process.env.NISC_EM_ALLOWANCE_ENFORCEMENT = "warn";
      try {
        const r = await mods.start.startNiscCampaignDispatch({
          campaignId: await createCampaign({ recipients: 3 }),
          immediate: true,
          channel: "manual",
        });
        expect(r.started).toBe(true);
        expect(r.warnings?.map((w) => w.code)).toEqual(["ALLOWANCE_EXCEEDED"]);
      } finally {
        process.env.NISC_EM_ALLOWANCE_ENFORCEMENT = "enforce";
        await setAllowance(null);
      }
    });

    test("concurrent requests respect the daily cap", async () => {
      await setPolicy("approval", { maxPerDay: 1 });
      const results = await Promise.allSettled([propose(await createCampaign()), propose(await createCampaign())]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    });
  });

  // ---------------------------------------------------------------------------
  describe("uncertain provider outcomes", () => {
    test("a crashed attempt is marked uncertain, never resent, and needs reconciliation", async () => {
      const cid = await createCampaign({ recipients: 2 });
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      await mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true });
      await q(
        `update nisc_em_email set status = 'SENDING', send_attempted_at = now() - interval '10 minutes', updated_at = now() - interval '10 minutes'
          where id = (select id from nisc_em_email where campaign_id = $1 order by id limit 1)`,
        [cid],
      );
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      expect(sesCalls).toHaveLength(1);
      expect(await emailStatuses(cid)).toEqual({ SENT: 1, UNCERTAIN: 1 });
      expect(await actionStatus(a.id)).toBe("requires_reconciliation");
    });

    test("a provider timeout is held as uncertain and not retried", async () => {
      const cid = await createCampaign({ recipients: 1 });
      await mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" });
      sesImpl = async () => {
        throw Object.assign(new Error("Connection timed out"), { name: "TimeoutError", code: "ETIMEDOUT" });
      };
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      expect(sesCalls).toHaveLength(1);
      expect(await emailStatuses(cid)).toEqual({ UNCERTAIN: 1 });
    });

    test("a throttled send is retried once SES accepts", async () => {
      const cid = await createCampaign({ recipients: 1 });
      await mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" });
      let first = true;
      sesImpl = async (to) => {
        if (first) {
          first = false;
          throw Object.assign(new Error("Maximum sending rate exceeded."), { name: "Throttling", $metadata: { httpStatusCode: 400 } });
        }
        return { MessageId: `ok-${to}` };
      };
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 4000 });
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 4000 });
      expect(await emailStatuses(cid)).toEqual({ SENT: 1 });
      expect(sesCalls).toHaveLength(2);
    });

    test("a failed queue publish leaves the campaign unsent and the action failed", async () => {
      const cid = await createCampaign();
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      enqueueImpl = async () => {
        throw new Error("QStash unavailable");
      };
      await expectError(mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true }), "QStash unavailable");
      expect(await campaignStatus(cid)).toBe("DRAFT");
      expect(await actionStatus(a.id)).toBe("failed");
    });
  });

  // ---------------------------------------------------------------------------
  describe("outreach safety", () => {
    test("an unverified sender is blocked", async () => {
      const cid = await createCampaign({ fromEmail: "news@unverified.test", domainId: null });
      await expectError(mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" }), "SENDER_UNVERIFIED");
      await q(`update nisc_em_domain set status = 'PENDING' where id = $1`, [`dom_${TEAM}`]);
      const cid2 = await createCampaign();
      await expectError(mods.start.startNiscCampaignDispatch({ campaignId: cid2, immediate: true, channel: "manual" }), "SENDER_UNVERIFIED");
      await q(`update nisc_em_domain set status = 'VERIFIED' where id = $1`, [`dom_${TEAM}`]);
    });

    test("suppressed and unsubscribed addresses are skipped at send time", async () => {
      const cid = await createCampaign({ emails: ["keep@it.test", "bounced@it.test", "unsub@it.test"] });
      await mods.start.startNiscCampaignDispatch({ campaignId: cid, immediate: true, channel: "manual" });
      await q(`insert into nisc_em_suppression (id, team_id, email, reason, created_at) values ($1, $2, 'Bounced@it.test', 'HARD_BOUNCE', now())`, [id("sup"), TEAM]);
      await q(`insert into nisc_em_audience (id, team_id, name, created_at, updated_at) values ('aud_it', $1, 'A', now(), now()) on conflict do nothing`, [TEAM]);
      await q(`insert into nisc_em_contact (id, audience_id, email, status, unsubscribed_at, created_at, updated_at) values ($1, 'aud_it', 'unsub@it.test', 'UNSUBSCRIBED', now(), now(), now())`, [id("ct")]);
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      expect(sesCalls).toEqual(["keep@it.test"]);
      expect(await emailStatuses(cid)).toEqual({ SENT: 1, SUPPRESSED: 2 });
    });

    test("an exhausted allowance and the policy recipient cap block sending", async () => {
      await setAllowance("2");
      await expectError(
        mods.start.startNiscCampaignDispatch({ campaignId: await createCampaign({ recipients: 3 }), immediate: true, channel: "manual" }),
        "ALLOWANCE_EXCEEDED",
      );
      await setAllowance(null);
      await setPolicy("manual", { maxRecipients: 2 });
      await expectError(
        mods.start.startNiscCampaignDispatch({ campaignId: await createCampaign({ recipients: 3 }), immediate: true, channel: "manual" }),
        "RECIPIENT_CAP",
      );
    });

    test("campaigns already sent or without recipients cannot be requested or started", async () => {
      await expectError(propose(await createCampaign({ status: "SENT" })), "Only a draft or scheduled");
      await expectError(propose(await createCampaign({ recipients: 0 })), "no recipients");
      const sent = await createCampaign({ status: "SENT" });
      const r = await mods.start.startNiscCampaignDispatch({ campaignId: sent, immediate: true, channel: "manual" });
      expect(r).toMatchObject({ started: false, status: "SENT" });
    });

    test("success is recorded only after SES accepts every email", async () => {
      const cid = await createCampaign({ recipients: 3 });
      const a = await propose(cid);
      await mods.service.approveAction({ id: a.id, approverId: USERS.other });
      await mods.service.executeAction({ id: a.id, executorId: USERS.other, sendNow: true });
      expect(await actionStatus(a.id)).toBe("queued");
      await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 4000 });
      expect(await actionStatus(a.id)).toBe("succeeded");
      const v = (await q(`select verification from ai_action where id = $1`, [a.id])).rows[0].verification;
      expect(v.counts.sent).toBe(3);
      expect(v.campaignStatus).toBe("SENT");
    });

    test("in approval mode the worker refuses a campaign without a matching approval", async () => {
      await setPolicy("approval");
      const cid = await createCampaign({ recipients: 2 });
      await q(`update nisc_em_campaign set status = 'SENDING' where id = $1`, [cid]);
      const run = await mods.dispatcher.dispatchNiscEmEmailQueueWithDebug({ campaignId: cid, maxRuntimeMs: 3000 });
      expect(run.result).toMatchObject({ ran: false, reason: "POLICY_BLOCKED", code: "APPROVAL_MISSING" });
      expect(sesCalls).toHaveLength(0);
    });
  });

  // ---------------------------------------------------------------------------
  describe("business profile", () => {
    beforeEach(async () => {
      await q(`delete from business_profile where team_id = $1`, [TEAM]);
      await q(`delete from team_member_permission where permission_key = 'team_settings.business_profile'`);
    });

    const owner = { id: USERS.owner };

    test("the owner creates it, every change is versioned and the history is append-only", async () => {
      const created = await mods.caller(owner).businessProfile.update({
        teamSlug: TEAM_SLUG,
        expectedVersion: 0,
        profile: { businessName: "Acme", serviceAreas: ["Nairobi"], bannedClaims: ["24/7 support"] },
      });
      expect(created.version).toBe(1);
      const updated = await mods.caller(owner).businessProfile.update({
        teamSlug: TEAM_SLUG,
        expectedVersion: 1,
        profile: { summary: "Plumbing" },
      });
      expect(updated).toMatchObject({ version: 2, businessName: "Acme", summary: "Plumbing", serviceAreas: ["Nairobi"] });
      const history = await mods.caller(owner).businessProfile.history({ teamSlug: TEAM_SLUG });
      expect(history.map((e: { version: number }) => e.version)).toEqual([2, 1]);
      expect(history[0].actor?.email).toBe("owner@it.test");
      await expectError(q(`update business_profile_event set version = 9 where team_id = $1`, [TEAM]), "append-only");
    });

    test("a stale editor gets a conflict instead of overwriting", async () => {
      await mods.caller(owner).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 0, profile: { businessName: "A" } });
      await expectError(
        mods.caller(owner).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 0, profile: { businessName: "B" } }),
        "CONFLICT",
      );
      const results = await Promise.allSettled([
        mods.caller(owner).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 1, profile: { businessName: "C" } }),
        mods.caller(owner).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 1, profile: { businessName: "D" } }),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect((await mods.profile.getBusinessProfile(TEAM)).version).toBe(2);
    });

    test("members read it; only permitted people edit; outsiders and API keys cannot", async () => {
      await mods.caller(owner).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 0, profile: { businessName: "Acme" } });
      const asReader = await mods.caller({ id: USERS.reader }).businessProfile.get({ teamSlug: TEAM_SLUG });
      expect(asReader).toMatchObject({ canEdit: false, profile: { businessName: "Acme" } });
      await expectError(
        mods.caller({ id: USERS.member }).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 1, profile: { businessName: "X" } }),
        "FORBIDDEN",
      );
      await q(`insert into team_member_permission (id, team_member_id, permission_key, access) values ('tm_member_bp', 'tm_member', 'team_settings.business_profile', 'write')`);
      const asMember = await mods.caller({ id: USERS.member }).businessProfile.update({
        teamSlug: TEAM_SLUG,
        expectedVersion: 1,
        profile: { businessName: "Acme Ltd" },
      });
      expect(asMember.version).toBe(2);
      await expectError(mods.caller({ id: USERS.outsider }).businessProfile.get({ teamSlug: TEAM_SLUG }), "NOT_FOUND");
      await expectError(
        mods.caller(owner, true).businessProfile.update({ teamSlug: TEAM_SLUG, expectedVersion: 2, profile: { businessName: "K" } }),
        "businessProfile.update",
      );
    });

    test("AI context is rendered from the saved profile", async () => {
      await mods.caller(owner).businessProfile.update({
        teamSlug: TEAM_SLUG,
        expectedVersion: 0,
        profile: { businessName: "Acme", bannedClaims: ["Guaranteed first page on Google"] },
      });
      const ctx = await mods.profile.getBusinessContext(TEAM);
      expect(ctx.version).toBe(1);
      expect(ctx.text).toContain("Business name: Acme");
      expect(ctx.text).toContain("- Guaranteed first page on Google");
      expect(ctx.text).toContain("Not provided yet: what the business does, services, service areas.");
    });
  });

  describe("Zepo proposals", () => {
    const zepoCall = (userId: string, campaignId: string, teamId: string | null = TEAM) =>
      mods.ops.executeZeepoAiOpsTool({
        name: "propose_campaign_send",
        input: { campaignId },
        userId,
        userRole: "CUSTOMER",
        teamId,
        teamName: "IT",
        baseCurrency: null,
      }) as Promise<Record<string, any>>;

    test("Zepo only creates an approval request as the signed-in user; nothing is sent", async () => {
      const cid = await createCampaign();
      const res = await zepoCall(USERS.member, cid);
      expect(res.error).toBeUndefined();
      expect(res.status).toBe("awaiting_approval");
      expect(res.sent).toBe(false);
      expect(res.approvalsPath).toBe(`/${TEAM_SLUG}/ai-actions`);
      const row = (await q(`select requested_by_id, requested_via from ai_action where id = $1`, [res.actionId])).rows[0];
      expect(row).toEqual({ requested_by_id: USERS.member, requested_via: "zepo" });
      const ev = (await q(`select actor_id, data from ai_action_event where action_id = $1`, [res.actionId])).rows[0];
      expect(ev.actor_id).toBe(USERS.member);
      expect(ev.data.requestedVia).toBe("zepo");
      expect(await campaignStatus(cid)).toBe("DRAFT");
      expect(enqueued.length).toBe(0);

      expect((await zepoCall(USERS.member, cid)).error).toContain("already has an open send request");

      expect(await actionStatus(res.actionId)).toBe("awaiting_approval");
    });

    test("with separation of duties, the person who asked Zepo cannot approve the request", async () => {
      await setPolicy("separation_of_duties");
      const cid = await createCampaign({ creator: USERS.owner });
      const res = await zepoCall(USERS.member, cid);
      expect(res.status).toBe("awaiting_approval");
      await expectError(mods.caller({ id: USERS.member }).aiActions.approve({ id: res.actionId }), "Someone other than");
      expect((await mods.caller({ id: USERS.other }).aiActions.approve({ id: res.actionId })).status).toBe("approved");
    });

    test("Zepo cannot propose without the user's own permission or outside their organization", async () => {
      const cid = await createCampaign();
      expect((await zepoCall(USERS.reader, cid)).error).toBeTruthy();
      expect((await zepoCall(USERS.outsider, cid)).error).toBeTruthy();
      expect((await zepoCall(USERS.member, cid, null)).error).toContain("organization");
      const otherTeamCampaign = await createCampaign({ team: OTHER_TEAM });
      expect((await zepoCall(USERS.member, otherTeamCampaign)).error).toBeTruthy();
      expect((await q(`select count(*)::int n from ai_action where subject_id in ($1, $2)`, [cid, otherTeamCampaign])).rows[0].n).toBe(0);
    });

    test("Zepo has no tool to approve, run or change policy, and the support widget cannot propose", () => {
      for (const name of mods.ops.ZEEPO_AI_OPS_TOOL_NAMES) expect(name).not.toMatch(/approve|execute|policy|permission/);
      const support = mods.ops.getZeepoAiSupportOpsTools({ includeInventory: true }).map((t: any) => t.name);
      expect(support).not.toContain("propose_campaign_send");
    });
  });

  describe("SEO recommendations", () => {
    test("replaces open recommendations from the stored audit, content gap and business profile", async () => {
      const projectId = id("seo");
      const auditId = id("audit");
      await q(
        `insert into seo_suite_project (_id, name, primary_domain, location_code, location_name, language_code, brand_entities, competitor_domains, team_id, created_by_id, created_at, updated_at)
         values ($1, 'Acme', 'acme.example', 2404, 'Kenya', 'en', '[]', '[]', $2, $3, now(), now())`,
        [projectId, TEAM, USERS.owner],
      );
      await q(
        `insert into seo_suite_audit_run (_id, project_id, target_url, status, max_pages, completed_at, created_at)
         values ($1, $2, 'https://acme.example', 'completed', 10, now(), now())`,
        [auditId, projectId],
      );
      await q(
        `insert into seo_suite_audit_issue (_id, audit_run_id, project_id, category, severity, title, url)
         values ($1, $2, $3, 'technical', 'error', 'Missing title', 'https://acme.example/a')`,
        [id("issue"), auditId, projectId],
      );
      await q(
        `insert into seo_suite_content_gap (_id, project_id, keyword, competitor_urls, search_volume, opportunity, created_at)
         values ($1, $2, 'burst pipe', '[]', 240, 'high', now())`,
        [id("gap"), projectId],
      );
      await q(
        `insert into business_profile (id, team_id, business_name, summary, service_areas, services, banned_claims, version)
         values ($1, $2, 'Acme Plumbing', 'Emergency plumbing.', '["Nairobi"]', '[{"name":"Leak repair"}]', '["24/7 service"]', 2)
         on conflict (team_id) do update set business_name = excluded.business_name, summary = excluded.summary, service_areas = excluded.service_areas, services = excluded.services, banned_claims = excluded.banned_claims, version = excluded.version`,
        [id("bp"), TEAM],
      );
      await q(
        `insert into seo_suite_recommendation (_id, project_id, type, category, title, description, dismissed)
         values ($1, $2, 'quick_win', 'keyword', 'Old open', 'placeholder', 0), ($3, $2, 'task', 'content', 'Kept', 'dismissed by a person', 1)`,
        [id("rec"), projectId, id("rec")],
      );

      let rows: Awaited<ReturnType<typeof mods.seo.refreshSeoRecommendations>> = [];
      try {
      rows = await mods.seo.refreshSeoRecommendations({ projectId, teamId: TEAM, domain: "acme.example" });
      const titles = rows.map((r) => r.title);
      expect(titles).toContain("Missing title");
      expect(titles).toContain("Content gap: burst pipe");
      expect(titles.some((t) => t.startsWith("Keep these claims"))).toBe(true);
      expect(titles).not.toContain("Old open");
      const gap = rows.find((r) => r.title.startsWith("Content gap"));
      expect(gap?.description).toContain("Stored search volume: 240.");
      expect(gap?.description).toContain("24/7 service");
      const stored = (await q(`select title, dismissed from seo_suite_recommendation where project_id = $1 order by title`, [projectId])).rows;
      expect(stored.some((r) => r.title === "Kept" && Boolean(r.dismissed))).toBe(true);
      expect(stored.some((r) => r.title === "Old open")).toBe(false);

      } finally {
        await q(`delete from seo_suite_project where _id = $1`, [projectId]);
        await q(`delete from business_profile where team_id = $1`, [TEAM]);
      }
    });
  });
});
