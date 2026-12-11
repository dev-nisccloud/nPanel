# Implementation handoff — 4 December 2026

Branch `npanel-ai-updates`. This records the recurring workflows, SEO fix proposals, business-aware recommendations and the customer Automation tab built on 4 Dec, plus release readiness. Read with `implementation-matrix-2026-11-29.md`.

The 4 Dec work is committed locally. On 6 Dec the P0 security remediation was committed as `e8cfadf5` and the remaining working-tree changes as `d57b7ae8`. The branch is 33 commits ahead of `origin/npanel-ai-updates`. Nothing is pushed or deployed. What the security patch changes, and why, is in `security-p0-remediation-2026-12-05.md`.

### Sign-in lifetime (6 Dec)

A signed-in session ends after 30 minutes without a request (`STANDARD_SESSION_MAX_AGE_SEC` in `packages/auth/src/session-policy.ts`). Each request extends it by another 30 minutes, and the database write is throttled to once a minute, so someone who keeps using nPanel stays signed in. There is no separate "log out after this many hours" limit. A move to a different network asks for the password again, or ends the session when the account is Google-only and has no two-factor.

The browser cookie was not moving with that extension, so it still expired 30 minutes after login. A slow check right after sign-in was also treated as logged out, which bounced the user to the login page and straight back in. Both are fixed: get-session rewrites the cookie to the current server expiry, a missing User-Agent no longer deletes the session, and a slow or just-completed sign-in is not treated as logged out.

Hostinger does not publish an hPanel session length, and its current web plans are Single, Premium and Unlimited rather than a plan named Standard. There is no Hostinger timeout to copy. The 30-minute idle timeout stays as it is until a different number of minutes is chosen.

**Migration 0089 applied to the shared dev database** (`aws-1-eu-central-2.pooler.supabase.com`, 5 Dec 2026, after approval). The migrator recorded 0089 as the only new migration: `__drizzle_migrations` went from 90 to 91 rows. `workflow_schedule`, `workflow_run`, `automation_event` and `seo_fix` now exist there. This was the only pending migration. The database's identity as staging or production was not confirmed; treat it as the shared dev/staging database, not a release. The release steps in section 6 still apply to the real staging and production databases.

## 1. Commit and branch status

- Local `npanel-ai-updates` is 22 commits ahead of `origin/npanel-ai-updates` and 0 behind. It contains all of `origin/staging` (merged locally as `8fac0106`).
- Earlier local commits, not pushed: `f53f10fa`, `6755161c`, `2a6029b2`, `de8c3b12`, `93e04539`, `70b6168f`, `8fac0106`, `44546640`.
- This work, committed locally on 4 Dec, not pushed:
  - `d7ed0f46` schema and migration 0089;
  - `dc782668` workflow engine and workers;
  - `d29aa332` SEO fixes and recommendations;
  - `b6207297` action framework;
  - `0ea24e70` UI;
  - the docs commit.

## 2. Cloud Run blocker (`CUSTOMER_OAUTH_ENCRYPTION_KEY`)

Not verified. `gcloud` is not installed in the Codespace and no Cloud Run credentials are available here. The key was not read, printed, recreated or rotated. Someone with project access needs to confirm two things without revealing the value:

- `gcloud run services describe <service> --region <region> --format="value(spec.template.spec.containers[0].env)"` lists the variable (or a secret reference) on the server and workers services.
- The secret version it points to is enabled.

## 3. What was built

### Recurring workflows (dispatcher)

- **Tables (migration 0089):** `workflow_schedule`, `workflow_run`, `automation_event` (append-only by trigger).
- **Workflow types:** rank tracking, website audit, AI visibility and SEO report, one schedule per type per SEO project. Each runs daily, every 3 days, weekly or monthly, at a set hour in the team's time zone.
- **Dispatch:** one QStash schedule, `npanel-workflow-dispatch`, runs every 5 minutes and calls `/api/workers/workflow-dispatch`. It locks due schedules with `FOR UPDATE SKIP LOCKED` and creates one run per slot (unique on schedule and slot). It moves the schedule to its next slot and records how many slots were missed. Each run is handed to `/api/workers/workflow-run`. Both routes check the QStash signature.
- **Executing a run:** the executor claims the run with a conditional update, so a repeated delivery does nothing. It holds a lease; when a lease expires the run is requeued, or timed out once its attempts are used.
- **Retries:** a failed run retries after 5, 10, 20 and 40 minutes. After 3 failed runs in a row the schedule pauses itself and notifies the requester and team owners.
- **Waiting audits:** an audit waits for the provider crawl and is checked again every 5 minutes. It fails after 3 hours.
- **Checks before every run, failing closed:**
  - The schedule is active.
  - The project still exists and belongs to the team. If not, the schedule is cancelled.
  - The requester still has `seo.reports` write access or is staff. If not, the schedule pauses.
  - The team's SEO plan is active. If not, the schedule pauses.
  - The project's monthly vendor budget is not used up.
  - For a manual run, credits are available.
- **Credits:** scheduled runs reserve no credits, following the decision that scheduled checks are part of the plan. "Run now" reserves the same credits as the existing manual action and refunds them if the run fails.
- **Usage:** each run records its estimated units, plus the provider units and cost from `seo_suite_vendor_usage` rows tagged with the run id.
- **Enabling:** off unless `NPANEL_WORKFLOW_DISPATCH_ENABLED=true` on the workers service. When enabled, the workers process creates the QStash schedule on boot.
- **Main files:** `packages/api/src/lib/workflow-rules.ts`, `workflow-service.ts`, `qstash/workflow-jobs.ts`, `apps/server/src/api/workers/workflow.ts`.

### SEO workflows

- **Rank tracking:** uses the existing rank check. It is skipped with "no keywords" when none are tracked, and fails if every keyword fails.
- **Website audit:** starts the existing audit and waits for the crawl. When the crawl is done it:
  - records new issues against the previous completed audit, as alert events;
  - refreshes recommendations;
  - prepares fix proposals.
- **AI visibility:** the existing capture.
- **SEO report:** the existing report, plus fix counts and recent runs.

A run is marked succeeded only after its result is stored.

### Business-aware recommendations

`seo_suite_recommendation` gains these columns:

- `page_url`
- `evidence`: which sources were used, with a state for each source (used, no data, not run, not connected, couldn't load).
- `business_relevance`
- `proposed_improvement`
- `automation_eligibility`
- `status`
- `source_audit_run_id`

The sources are Audit, Search Console, Rank tracking, AI visibility and Business profile. Nothing is filled in when a source has no data. The Smart recommendations tab shows the page, "Suggested", "Why it matters for you" and the source list.

### SEO fix proposals (`seo_fix`)

- **Fix types:** page title, meta description and image alt text, built from the latest audit and business profile (`seo-fix-rules.ts`, `seo-fix-service.ts`).
- **Too-long titles:** shortened at a word boundary with no new words. The shortened title does not end on a joining word, or on an orphan after "and" or "or".
- **Missing titles:** built from the page heading and the saved business name. When there is no source text, the status is `needs_input` with no invented wording.
- **Edits:** the customer can accept, edit, write wording or reject. Edits that contain one of the profile's banned claims are refused.
- **No live changes:** accepting records approval only. Nothing is changed on the website, and no executable website action is registered.
- **Verification:** the next audit confirms the fix and marks it resolved, with `audit_recheck` as the evidence.

### Action framework additions

- `ai_action` gains `actual_units`, `workflow_run_id` and `rollback_status`. New actions get `not_supported`, and Outreach sends record the number of messages sent.
- **Staff as actor:** agency staff approving, rejecting, cancelling or executing an action are recorded as staff, so customers see one history for managed work.
- SEO uses the same records. There is no separate SEO execution framework.

### Customer API and UI

- **SEO Suite procedures:**
  - `seoWorkspaceOverview`
  - `listWorkflowRuns`
  - `upsertWorkflowSchedule`
  - `setWorkflowScheduleState`
  - `runWorkflowNow`
  - `listSeoFixes`
  - `decideSeoFix`
  - `editSeoFixProposal`
  - `listAutomationActivity`
- **Access rules:** all are scoped to the caller's team and need `seo.reports` (read for queries, write for changes) plus an active SEO plan. They are on the customer allowlist. Charging happens only in the executor.
- **New Automation tab** (customer and staff):
  - Summary cards: site health, next run, open findings, waiting for you, and this month's runs and credits.
  - A monitoring row per workflow, with cadence, Turn on, Pause, Resume, Turn off and Run now.
  - Proposed fixes, with current and proposed text, the reason and "How it is confirmed".
  - Recent runs.
  - An activity list naming Nisc staff, a team member, or Automatic.

## 4. Tests and checks (run 4 Dec)

| Check | Result |
| --- | --- |
| `packages/api` `bun run check-types` | 0 errors |
| `apps/server`, `packages/db`, `apps/web` type checks | 0 errors (`apps/www.nisccloud.com` unchanged, not rechecked) |
| Workflow integration suite (local Postgres, mocked DataForSEO and QStash) | 13 / 13 |
| Action framework integration suite | 45 / 45 (58 / 58 when run together) |
| Unit suites: fix rules, recommendations, workflow rules, entitlement rules | 37 / 37 |

The integration suite covers:

- concurrent dispatch creating one run, and a repeated delivery doing nothing;
- retry and backoff, pause after 3 failures, and notifications;
- exhausted credits, refund on failure, pause and resume;
- revoked permission, cancelled plan, lease expiry and timeout, and the audit deadline;
- duplicate manual runs, cross-tenant access (NOT_FOUND), read-only access (FORBIDDEN), and append-only history;
- an acceptance flow: a scheduled audit waits, then succeeds, then fix proposals and recommendations are created. A banned claim edit is refused, an edit is accepted, and a second audit resolves the fix and alerts a new issue.

**Browser check:** run on a local demo (local database, local API, panel on port 5176) as a customer team member. The Automation tab rendered the summary, monitoring rows, proposed fixes, runs and activity. Screenshots are in Cursor's browser-screenshots folder: `page-2026-12-04T20-22-02-513Z.png` (summary), `page-2026-12-04T20-22-37-987Z.png` (monitoring), `page-2026-12-04T20-23-54-936Z.png` (activity). The proposed fixes were captured inline in the session, not saved to a file. The demo found the dangling title ("…leak repair and blocked"), which is now fixed and has a unit test.

**Not tested:** real DataForSEO or QStash calls, the deployed workers service, and staging data.

## 5. Usage and cost notes

- **Credit cost of "Run now":** rank tracking 15, audit 10, AI visibility 10, report 0 (`SEO_SUITE_DATA_CREDIT_COSTS`).
- **Scheduled runs are free to the customer but cost Nisc vendor spend.** Worst case at published DataForSEO rates (SERP $0.002 per keyword): daily rank tracking for 75 keywords is about US$0.15 a day, roughly US$4.50 a month. A weekly audit is roughly US$0.10 each at the 10-credit estimate. The existing per-project budget alert stops runs once a project's monthly vendor spend is reached.
- **Recalibration:** after a month, compare `workflow_run.provider_units` and `provider_cost_estimate` with plan revenue. Limit cadences per plan if daily rank tracking is too costly.

## 6. Staging release procedure

**Migrations.** 0084–0088 are already on the `staging` and `production` branches, and a push to those branches runs migrations in CI. Only 0089 (`0089_recurring_workflows`) is new. It is additive:

- four new tables;
- new nullable or defaulted columns on `seo_suite_recommendation` and `ai_action`;
- partial unique indexes;
- an update-blocking trigger on `automation_event` that reuses `ai_action_block_update()` from 0085.

**Steps, each needing approval:**

1. Commit in the boundaries in section 9 and push `npanel-ai-updates`. Open a PR into `staging`.
2. Before merging, take a backup of the staging database and confirm `__drizzle_migrations` records 0088.
3. Merge. CI type checks, builds, runs 0089 on staging and deploys the server, workers and web.
4. On the staging workers service, set `NPANEL_WORKFLOW_DISPATCH_ENABLED=true`. Set `QSTASH_WORKFLOW_WORKER_ENDPOINT` only if the workers' public URL differs from the existing worker endpoint variables. Redeploy the workers.
5. **Post-deploy checks:**
   - The QStash console shows the `npanel-workflow-dispatch` schedule.
   - A test SEO project with one schedule gets a `workflow_run` within 10 minutes and finishes `succeeded`.
   - `automation_event` has rows.
   - A manual run on a team with no credits is skipped.
   - Turning the flag off stops new runs.
6. **Rollback:** set the flag to false. The tables can stay; the code ignores them when the flag is off.

## 7. Catalogue seed status

The seed has not been run. It is `apps/server/src/scripts/seed-seo-reports-product.ts`, product `nisc-seo-reports` "Ovnia Discover", priced in KES. These are the seed's own prices; none were invented.

| Plan | Plan id constant | Price / month | Allowances |
| --- | --- | --- | --- |
| Search Essentials | `NISC_SEO_REPORTS_PLAN_IDS.essentials` | KES 25,000.00 | 1 website, 1 GSC, 1 GA4, 25 tracked keywords, 1,000 SEO data credits |
| Search Growth (default, popular) | `NISC_SEO_REPORTS_PLAN_IDS.growth` | KES 65,000.00 | 1 website, 1 GSC, 1 GA4, 75 tracked keywords, 3,000 credits |
| Enterprise (agency only, hidden) | `NISC_SEO_REPORTS_PLAN_IDS.enterprise` | KES 0.00 (quoted) | 10 GSC, 10 GA4; other limits set per subscription |

Other seed settings:

- Legacy plans are hidden but keep renewing.
- Usage overuse is HARD and resets monthly.

Existing subscriptions need `apps/server/src/scripts/backfill-seo-suite-usage.ts` after the seed. Both need approval and a target database.

## 8. WordPress connector plan (design only, nothing built)

Goal: apply accepted `seo_fix` rows (title, meta description, image alt) to Nisc-hosted WordPress sites, then verify them.

1. **Connector:** a small Nisc SEO plugin, packaged and released like `apps/nisc-payment-gateway-wp`, with its own plugin check workflow.
   - It exposes signed REST endpoints for reading and setting one post's title or SEO meta and one attachment's alt text.
   - It writes to Yoast or Rank Math meta when either is active, and otherwise to core fields.
   - It does not run arbitrary code or SQL, and it has no file or SSH access.
2. **Install and pairing:**
   - On Nisc-hosted sites, install through the existing Plesk WordPress integration (`routers/plesk/wp-install.ts`).
   - For external sites, the customer installs the plugin and pastes a one-time pairing code. Pairing stores a per-site key, encrypted like other customer credentials, scoped to that site.
3. **Executor:**
   - A registry action `seo.fix.apply`, executed through `ai_action`, needing approval and following the existing policy.
   - It stores the previous value for rollback (`rollback_status` becomes `available`).
   - It uses one idempotency key per fix.
4. **Verification:**
   - Fetch the public page and compare the `<title>`, meta description or alt with the approved text.
   - The next audit confirms the result (the existing `audit_recheck`).
   - The action reaches "verified" only after both.
5. **Rollback:** restore the stored previous value through the same endpoint, recorded as its own action event.

The action is registered only once the plugin, executor and verification exist. Autopilot stays off.

## 9. Proposed commit boundaries

1. Schema and migration 0089:
   - `packages/db/src/schema/automation.ts`, `schema/seo-suite.ts`, `schema/ai-actions.ts`, `schema/index.ts`;
   - `migrations/0089_*`, `_journal.json`, `meta/0089_snapshot.json`;
   - their siblings.
2. Workflow engine and workers:
   - `workflow-rules(.test).ts`, `workflow-service.ts`, `automation-events.ts`, `qstash/workflow-jobs.ts`, `seo-suite-jobs.ts`;
   - `apps/server/src/api/workers/workflow.ts`, `create-app.ts`, `workers-index.ts`;
   - `workflow-dispatcher.integration.test.ts`.
3. SEO fixes and recommendations:
   - `seo-fix-rules(.test).ts`, `seo-fix-service.ts`, `seo-recommendations.ts`, `seo-recommendation-refresh.ts`;
   - `routers/seo-suite/index.ts`, `seo-suite-entitlement-rules(.test).ts`.
4. Action framework (staff actor and units):
   - `ai-action-service.ts`, `routers/ai-actions.ts`;
   - `ai-action-framework.integration.test.ts`.
5. UI:
   - `automation-tab.tsx`, `seo-suite-detail-page.tsx`, `seo-suite-scope.tsx`, `smart-recommendations-tab.tsx`.
6. Docs:
   - this file and both matrices.

## 10. Remaining blockers and open items

- Cloud Run key check (section 2) needs someone with GCP access.
- The P0 patch is committed and verified locally (type check and production build, 6 Dec) and is not deployed. Production and staging still have the backup, database-move, diagnostic, TLS and SSH host-key holes until this branch is merged to `staging` and then `production`. Before that deploy, set the infrastructure allowlists, remove `PLESK_XML_PASSWORD`, and leave backups disabled. See `security-p0-remediation-2026-12-05.md`.
- Approval is still needed to push, open the PR to `staging`, and enable the dispatch flag. Migrations 0089 and 0090 are applied on the shared database; the staging deploy runs them on the staging database. Catalogue seed and backfill are still outstanding.
- Search Console evidence shows "not connected" until a project links GSC. Rank and AI visibility evidence depend on those runs having data.
- A missing main heading (`page_h1`) is proposed from the page title already stored by the audit. A redirect proposes the same-site address the server already sent; a redirect chain, a different site, or a missing target waits for a person. A page nothing links to asks which page on the site should link to it. An HTTP page proposes the same address with HTTPS. A canonical that points at a redirect, a broken page, back and forth, or another page that itself points elsewhere asks for the right address and does not guess it. A title or description stored on more than one page is named, including the other addresses, and a replacement is not written. More than one title tag on a single page asks for the one title to keep. A page that returns an error, uses a hard-to-read address, a meta refresh, a broken link, a link to a redirect, or an HTTP link asks for the address and does not guess it. Repeated content, a repeated meta tag, placeholder text, and a title or description that does not match the page ask for wording. Schema markup and page-speed checks are not proposed. The WordPress connector is still a plan only.
- The WordPress connector is a plan only.
- The cadence-per-plan limits and the vendor-cost review after one month are still open decisions.
