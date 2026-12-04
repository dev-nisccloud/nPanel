# Nisc Cloud — AI-native SaaS + Outcome-as-a-Service implementation matrix

Date: 29 Nov 2026 · Branch: `npanel-ai-updates` · Inspected against the working tree, not older audits.

Status key: **Done** (works end to end in code) · **Partial** (pieces exist, gaps listed) · **Missing** · **Blocked** (needs a decision or environment, not code).

## 0. Engineering workflow and operating models (updated 1 Dec 2026)

**Branches.** `npanel-ai-updates` is the feature branch Cursor works on. `staging` (renamed from `main` on 1 Dec) is the staging integration branch, and `production` is live. Changes move by pull request: feature to `staging`, staging test and review, then `staging` to `production` with production approval. `origin` (githubnisccloud) and `source` (dev-nisccloud) both use `staging` as their default branch.

**What a push does** (`.github/workflows/deploy.yml`):

| Push to | Runs |
| --- | --- |
| `npanel-ai-updates` | Nothing |
| `staging` | Type check, build, staging migrations (`DATABASE_URL_STAGING`, falling back to `DATABASE_URL`), then staging server, workers and web on Cloud Run |
| `production` | Production migrations over SSH on the Compute Engine VM, then production server, workers and web on Cloud Run (`DATABASE_URL_PRODUCTION`) |

Other workflows (system stack, WordPress plugin check and release) are manual only.

**Gaps to close before relying on CI:**
- Type checking is on (4 Dec 2026). The API, server, panel and database packages set `noCheck` to false, and their check scripts no longer ignore a failed check. A new type error fails the check.
- The staging DB secret falls back to `DATABASE_URL`.
- Production migrations target the VM's Postgres, while the production services use `DATABASE_URL_PRODUCTION`. Whether those are the same database is unconfirmed.
- Migrations run on every push to `production`, so a merge is a migration.

**Migrations after merging `staging` (1 Dec).** `staging` and `production` already record staging's 0079–0083 (storage, sales service orders). This branch's migrations now follow them:
- 0084 CRM service routing, renamed from 0082 and re-dated. The old date was older than what production records, so the migrator would have skipped it. It is idempotent, because the staging database already ran it.
- 0085 AI action framework.
- 0086 schema drift.
- 0087 business profile.
- 0088 mailbox assignment (from `staging`).
- 0089 recurring workflows, SEO fixes and recommendation evidence (4 Dec, this branch only, applied to the local test database only).

As of 4 Dec, 0084–0088 are on the `staging` and `production` branches. 0089 is the only migration not yet there.

`verify-migrations.ts` checks five cases: clean, production-like, staging-like, missing history rows, and pushed columns.

**Development environment.**
- The Codespace is 2 cores, 8 GB RAM and 32 GB disk, with the disk 90% full.
- `apps/server/.env` uses a shared Supabase database. Its staging worker endpoints, staging SES configuration set and M-Pesa sandbox suggest it is the staging database; unconfirmed.
- Tests and migrations run against the local `npanel-pg-test` container.
- `db:migrate` and `drizzle-kit push` refuse a remote host read from that file unless `MIGRATE_CONFIRM_HOST` names it.

**Operating models in one platform.** Infrastructure, SaaS, AI-assisted software, Agentic as a Service, Outcome as a Service, expert-managed services and professional implementation are delivery modes of the same products, not separate platforms. Self-service stays the base: customers can still buy, configure and run every product themselves.

Agentic work goes through one shared path: the action framework (`ai_action`, registry, policies, append-only events), existing queues and existing services. Zepo becomes the layer that proposes and, under policy, executes registry actions.

Outcomes are recorded at five levels, kept separate:
1. Proposed.
2. Executed.
3. Accepted by a provider (for example SES message ids).
4. Technically verified (for example delivery events, metadata re-read from the site).
5. Business outcome, which Nisc Cloud reports but does not guarantee.

Billing stays subscription, resource and usage based. Execution cost (`estimatedUnits`, `creditCost`) and verified outcomes are recorded for later commercial decisions; there is no outcome-only pricing. Autopilot stays off.

## 1. P0 — commercial readiness

| Capability | Status | Evidence | Gap / next step |
| --- | --- | --- | --- |
| Website commercial copy (SEO, Outreach, SSL, help, PHP, policy) | Done | 29 Nov correction pass, see `capability-matrix-2026-11-29.md` | Facts still to confirm by Nisc: support hours, mail hosts, Paybill on invoice |
| Compute catalogue robustness (VPS / VDS / dedicated) | Done | `apps/www.nisccloud.com/src/lib/vps-plans-api.ts` (`hasInventory`, `fetchComputePricingContext`) | Cold VPS list takes ~22 s on the API side; worth caching server-side later |
| SEO Suite tenant isolation | Done (staff-gated) | `packages/api/src/lib/seo-suite-access.ts` + tests; `routers/seo-suite/index.ts` — every procedure now resolves the project through `getProjectOrThrow(actor, id)`, `listProjects` is team-scoped, `dismissRecommendation`, `updateRankTracker`, `saveKeywords.listId`, 7 list queries and `usageSummary` now check the project | `requireAgency` still blocks customers. Opening it is the next step (row below) |
| Customer-facing SEO Suite | Done in code (not deployed, seed not run) | Backend: `seoSuiteProcedure` middleware, `lib/seo-suite-entitlement-rules.ts`, `lib/seo-suite-entitlements.ts`, `teamUsage` procedure, self-service `createProject` capped by `seo_suite_websites`. Dashboard: `/$slug/seo-suite` routes reuse the staff components through `seo-suite-scope.tsx` (13 customer tabs, usage card, no vendor-cost panel or credentials banner); SEO Suite entry in the customer sidebar under SEO with the `seo.reports` permission; teams without an SEO plan see the plans | Run the seed and `backfill-seo-suite-usage.ts` (approval); browser check with a customer login |
| SEO catalogue (Essentials / Search Growth / Enterprise) | Blocked | Seed `apps/server/src/scripts/seed-seo-reports-product.ts` defines new plan ids; live catalogue still lists legacy starter/growth/pro | Needs approval to run seed against production (prices KES 25,000 / 65,000 come from the seed, not from me) |
| Social catalogue | Blocked | `seed-social-media-product.ts` not applied | Same approval question |
| Checkout + provisioning for catalogue plans | Partial | `lib/storefront-cart-*.ts`, `lib/storefront-order-completion.ts`, `lib/subscription-usage-provisioning.ts` (`provisionInitialUsageCreditsForSubscription`) | Domain-transfer quotes use the registry or reseller fee plus margin (`resolveDomainTransferUpsellPriceKes`) and ignore the handoff amount (2 Dec 2026, not sandbox-tested). The signed total lasts for the exchange-rate snapshot (at most 6 hours) and the cart does not show a countdown. Public card checkout is Paystack for KES and USD and stays hidden until the Paystack key and the matching currency flag are set; a new Jenga card payment is refused (3 Dec 2026). Not verified end to end for SEO because plans are unpublished and live payments are not allowed. Needs a test/sandbox payment path |

## 2. P1 — shared AI action framework and agentic products

| Capability | Status | Evidence | Gap / next step |
| --- | --- | --- | --- |
| Tool execution log | Partial (Zepo tools); action events done for registry actions | `zeepo_ai_tool_invocation` (status queued→running→succeeded/failed/cancelled, args, result, team) | No `proposed / awaiting_approval / approved / rejected / rolled_back` states, no cost estimate, no verification result |
| Write actions through Zepo | Partial | `routers/zeepo-ai/ops-tools.ts`: `create_support_ticket`, `submit_creative_brief` write; `propose_campaign_send` (committed `f3f8d259`, `lib/zepo-action-proposals.ts`) only creates an `outreach.campaign.send` approval request as the signed-in user, recorded with `requested_via = zepo` | Zepo has no approve, execute or policy tool. Only one registry action exists, so only one proposal tool; more follow as handlers are added to the registry |
| Approval + Autopilot policies | Done for Outreach send (30 Nov, uncommitted, migration 0083 not applied anywhere but local) | `ai_action`, `ai_action_event` (append-only), `ai_action_policy`, `ai_action_policy_event` (append-only); `lib/ai-action-rules.ts` (11-state lifecycle, policy modes), `lib/ai-action-service.ts`, `lib/ai-action-registry.ts`, `lib/nisc-em-start-dispatch.ts` (single guarded send start), `routers/ai-actions.ts`, `/$slug/ai-actions` | Autopilot is defined but not selectable (fails closed to approval). Only `outreach.campaign.send` is operational; other registry entries are planned. Transactional email is not under policy |
| AI credits / metering | Done | `zeepo_ai_token_ledger`, `zeepo_ai_usage_event`, `nisc_client_subscription_usage` | Actions need to reserve/debit credits against these, not a new ledger |
| Audit trail | Done (pattern) | `*_activity_log` tables, `user_activity_log`, `agency_permission_denial_log` | Action framework should write here |
| Business context (brand facts, voice, offers) | Partial (committed `f3f8d259`, migration 0087) | `business_profile` + append-only `business_profile_event`; `lib/business-profile-rules.ts` (limits, prompt block labelled as data, banned claims, expired offers dropped); `lib/business-profile-service.ts` (`getBusinessContext`); `routers/business-profile.ts`; Settings > Business Profile. People edit it (owner, `team_settings.business_profile` write, agency admins); API keys and AI cannot | Read by Zepo, the Outreach AI email builder, and SEO recommendations (same commit). Recommendations use the stored audit, content gaps and profile, and no longer insert a fake keyword count |
| Recurring workflows / scheduler | Done in code (4 Dec, uncommitted, migration 0089 local only) | `workflow_schedule`, `workflow_run`, append-only `automation_event`; `lib/workflow-rules.ts`, `lib/workflow-service.ts`, `lib/qstash/workflow-jobs.ts` (QStash schedule `npanel-workflow-dispatch`, every 5 min), `apps/server/src/api/workers/workflow.ts`. One run per slot, claim + lease, retries 5/10/20/40 min, pause after 3 failures with notifications, fail-closed prechecks (permission, plan, budget, credits for manual runs). Scheduled runs reserve no credits; "Run now" does. 13 integration tests. See `implementation-handoff-2026-12-04.md` | Off until `NPANEL_WORKFLOW_DISPATCH_ENABLED=true` on workers. Needs commit, staging migration and a staging run check |
| Agentic SEO / AI Search | Partial | Keyword research, rank, audit, backlinks, AI visibility, prompt explorer, alerts, reports all exist (staff). `generateRecommendations` rebuilds open recommendations from the latest completed audit, stored content gaps and the business profile (committed `f3f8d259`) | 4 Dec (uncommitted): recommendations carry page, evidence per source (audit, Search Console, rank, AI visibility, business profile), business relevance and proposed improvement. `seo_fix` proposals for title, meta description and image alt, with accept / edit / reject, banned-claim check, and verification by the next audit. Scheduled audits record new issues as alerts. Customer Automation tab shows monitoring, fixes, runs and activity. Still missing: schema / redirect / internal-link fixes, and an apply path (WordPress connector, planned in the handoff, not built) |
| Agentic Nisc Outreach | Partial | Campaign send via QStash, dispatcher lease (`nisc_em_dispatcher_lease`), quota reservations unique per send job, suppression, SES message id unique; AI email builder (`email-builder` routers, `lib/qstash/email-builder-ai`) | Approval before send, scope hash, email allowance, UNCERTAIN outcomes and suppression recheck now done (30 Nov). Still missing: campaign draft from business context, recurring newsletters, result report |
| Expert-managed mode | Partial | Contact flow `service=market`, `#managed` sections on site | Staff are now recorded as a separate actor on action approvals, rejections, cancellations and executions, and on automation events (4 Dec, uncommitted); the Automation tab names "Nisc staff". Still missing: a managed-service product and a way to record agreed scope |

## 3. P2 — AI app deployment, external API, MCP

| Capability | Status | Evidence | Gap / next step |
| --- | --- | --- | --- |
| Customer API keys | Hardened | `lib/api-key-policy.ts` + tests: new keys need specific endpoints (no `*`) and an expiry of at most 365 days; no key, including legacy `*` keys, can call `apiKeys.*`. Dialog in `agency.api-keys` updated, list shows expiry | Existing `*` keys still work (cannot inspect production keys); staff keys still skip MFA, now limited by scope and expiry |
| MCP server | Partial | `routers/mail-mcp.ts` (staff super-admin only) | Customer MCP over OAuth with scoped tools, built on the same action registry |
| AI app deployment (Headless-style) | Missing | Plesk hosting, FTP, phpMyAdmin endpoints exist; no git/Node app deploy router | Later: deploy-from-repo onto Plesk Node/static, driven by MCP |

## 4. P3 — advertising / more marketing automation

Not started; intentionally deferred.

## Benchmarks (verified from vendor docs, Nov 2026)

- **Search Atlas OTTO** — crawls, proposes fixes (titles, meta, headings, schema, internal links, alt text), deploys via a JavaScript pixel / WordPress plugin / Cloudflare Worker. Statuses Suggested → Approved → Deployed → Needs attention; Deploy All; per-item rollback; default is autopilot with an optional approval mode; "Deep Freeze" keeps deployed fixes live after cancellation. Marketing claims about ranking outcomes are not verifiable.
- **Hostinger Connector / Headless** — MCP server (hosted with OAuth 2.1 or local npm), 372 tools across VPS, websites, Reach, domains, mail, WordPress, ecommerce, DNS; per-product servers; confirmation is left to the editor. Headless is an agent skill that provisions a backend and deploys a site from a prompt, never overwriting a live site.
- **Hostinger Reach** — plan limits (subscribers, emails/month) plus a shared credit balance; each AI action has a fixed published credit cost, charged only on success; drafting is free, creating costs credits.
- **Foundly SEO (Nairobi)** — "You approve. The rest runs." Audit → plan → articles checked against a customer fact sheet → fixes written as exact title/meta/schema/redirect with one-click apply to WordPress/Webflow → weekly GSC scorecard. Software plans plus a managed tier. Direct local competitor.

Takeaways for Nisc: per-action records with clear statuses and rollback (OTTO), published per-action credit costs on top of plan limits (Reach), a customer fact sheet as guardrail (Foundly), MCP scoped per product (Hostinger). Nisc's advantage: it hosts the sites, so fixes can be applied server-side on Nisc-hosted WordPress instead of client-side injection.

## Proposed execution prompts (one at a time)

1. **Customer SEO Suite access** — open read + project creation to customers with team permission + subscription entitlement + usage limits; dashboard routes under `$slug`.
2. **AI action framework v1** — `ai_action` + `ai_autopilot_policy` tables, action registry, approval inbox, credit reservation, activity log; first actions: SEO recommendation apply (Nisc-hosted WordPress) and Outreach campaign draft → approve → send.
3. **Business context** — team fact sheet + voice, consumed by SEO, Outreach and Zepo.
4. **Recurring dispatcher** — due rank checks, audits, prompt runs, scheduled reports.
5. **API key hardening + customer MCP** (or earlier if question 3 says now).

## SEO data credits (approved 29 Nov; in the seed, seed not run)

Unit: 1 credit ≈ US$0.01 of worst-case DataForSEO cost (published pay-as-you-go rates, Nov 2026: SERP live $0.002/request, Labs $0.012/task + $0.00012/item, Backlinks $0.024/request + $0.000036/row, On-Page $0.00015/page). Costs per action live in `SEO_SUITE_DATA_CREDIT_COSTS`: keyword research 4, keyword overview 2, domain overview 3, competitors 2, keyword gap 5, backlink summary 3, live SERP 1, manual rank refresh 15, site audit 10, single page audit 1, AI visibility refresh 10, prompt explorer 5. Credits are charged only on success.

| Plan | Proposed monthly credits | Worst-case vendor cost | Share of plan price (approx., KES ≈ 129/USD) | Roughly equals |
| --- | --- | --- | --- | --- |
| Search Essentials (KES 25,000) | 1,000 (approved, in seed) | ≈ US$10 | ≈ 5% | 250 keyword researches, or 100 site audits |
| Search Growth (KES 65,000) | 3,000 (approved, in seed) | ≈ US$30 | ≈ 6% | 750 keyword researches, or 300 site audits |
| Enterprise | Set per subscription | — | — | — |

Scheduled rank checks and audits (once the recurring dispatcher exists) are part of the plan, not credits. Recalibrate after one month from `seo_suite_vendor_usage.cost_estimate`.

Self-service limits in the seed (not run): Search Essentials and Search Growth each cover 1 website (`seo_suite_websites`) and 25 / 75 tracked keywords (`seo_tracked_keywords`). Enterprise limits are set per subscription by staff. Existing subscriptions — including retired-plan subscribers — were provisioned before these usage kinds existed, so they need a one-off backfill of usage rows when the seed is run; until then they see "contact Nisc" messages for project creation and keyword tracking.
