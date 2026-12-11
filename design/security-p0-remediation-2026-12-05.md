# P0 security remediation, 5 Dec 2026

Status on 6 Dec: committed locally on `npanel-ai-updates` as `e8cfadf5`, with the rest of the branch in `d57b7ae8`. Type check (`bun run check-types`, 11 packages) and the production build (`bun run build`, 9 tasks, including the website prerender of 57 routes) both passed on this commit. Not pushed and not deployed. The release path chosen is to ship this whole branch through staging, not a production-only hotfix.

## What was fixed, and why

A signed-in customer could call every JetBackup procedure, including the master encryption key and factory reset, because those procedures only checked that someone was signed in. The same gap let any signed-in user move a database between subscriptions, read the Plesk and registry diagnostic pages without signing in, open phpMyAdmin over an unverified TLS certificate, and open a VPS root shell without checking the server's SSH host key. Production and staging both still run that code. The request log for 21 Apr to 5 Dec shows no customer or anonymous caller used the backup procedures; the log does not cover the plain HTTP routes or the SSH websocket, so that is not proof they were unused.

| Change | Why |
|---|---|
| Every `niscBackup.*` procedure is off unless `NPANEL_NISC_BACKUP_ENABLED` is exactly `true`, and then only for user ids listed in `NPANEL_INFRA_ADMIN_USER_IDS` or `NPANEL_INFRA_OWNER_USER_IDS`. Being a super admin, staff, or signed in grants nothing. API keys and impersonated sessions are refused. Owner actions also need a two-factor session. | Stop any customer, and any unlisted staff account, from reaching JetBackup. |
| Master key, disaster recovery, deletes, settings changes and plugin actions are owner-only. Factory reset is refused in the router and again in the JetBackup client. | These actions destroy or expose every customer's backups. There is no operational reason to factory-reset JetBackup from nPanel. |
| Customers get `customerBackups.listForSubscription`: read-only, one subscription they can already open, matched by that subscription's exact domain. | The hosting page was calling the unscoped backup list. A name prefix could have matched another customer's account. Restores and downloads stay with support until a scoped version exists. |
| `databasesAssign.assign` checks both subscriptions and that the database is on the source. A move between different customers needs an infrastructure admin. | The old procedure sent the move to Plesk with no ownership check. |
| Plesk and KENIC test routes, both health checks, and `plesk.healthCheck` require an infrastructure admin. `PLESK_XML_PASSWORD` is removed from code and `turbo.json`. Service plans are staff-only. | These pages disclosed how the server is configured, and the password variable implied a second, unused admin login. |
| WordPress calls read the misspelled `installationsIds` field, and a customer call that names no site is refused. | That spelling skipped the ownership check, so a customer could change security measures on someone else's installation. |
| phpMyAdmin verifies TLS again. FTP always uses TLS. The proxy no longer logs Plesk session cookies. | Orion's certificate is valid for `orion.nisccloud.com`. The old bypass accepted any certificate, and the browser could turn FTP encryption off. |
| The VPS terminal pins the SSH host key after the user confirms the fingerprint, and refuses a changed key before the password is sent. A reinstall has an explicit reset. | Without this, a different machine at that address would receive the root password. |

## Exposure in the live revisions

Last successful deploys: production `945b6922`, staging `b8980449` (both 4 Dec, GitHub Actions `deploy.yml`). Both contain every flaw below.

| Flaw | Production and staging | Since |
|---|---|---|
| Any signed-in user can call all ~130 `niscBackup.*` procedures (master key, factory reset, delete destinations and backups, restores, plugin install) | Vulnerable | 31 Jul 2026 |
| `plesk.databasesAssign.assign` has no ownership check | Vulnerable | 21 Mar 2026 |
| `/api/plesk/test-connection` and `/api/kenic/test-connection` need no sign-in | Vulnerable | Mar and Apr 2026 |
| phpMyAdmin proxy skips TLS verification | Vulnerable | 18 Aug 2026 |
| VPS terminal accepts any SSH host key | Vulnerable | May 2026 |
| WordPress procedures: no installation ownership check at all | Vulnerable (fixed only in unpushed local commit `f53f10fa`) | |
| VPS terminal: device and host IP come from the browser, so any user can open root on any Hivelocity device, or send its root password to a host they control | Vulnerable (fixed only in `f53f10fa`) | |
| FTP routes take credentials from the browser | Vulnerable (fixed only in `f53f10fa`) | |

Public entry points: `npanel-server-staging` and `npanel-server-production` on their direct `*.run.app` URLs (the web app calls these, `--allow-unauthenticated`), which serve `/trpc/*`, `/api/trpc/*`, every `/api/*` route listed in `apps/server/src/create-app.ts` and the `/api/ws/vps-ssh` websocket. `npanel-workers-*` (also public, custom domain `npanel-workers.nisccloud.com`) runs with `NPANEL_SERVICE_ROLE=workers` and does not mount tRPC or these routes.

## What the logs show

Evidence copied to `/workspaces/p0-incident-evidence/api_request_log-backup-plesk.json` (outside the repo, mode 600), from `api_request_log` on the database configured in `apps/server/.env` (Supabase pooler, eu-central-2), read in a read-only transaction.

- Log window: 21 Apr to 5 Dec 2026. `niscBackup.*` calls: 105, between 31 Jul and 26 Sep, all by one AGENCY_SUPER_ADMIN account from one IP. No customer, anonymous or API-key caller.
- No call ever reached `system.*`, any `delete*`, `addQueueItems`, `destinations.manage` or `plugins.*`.
- `plesk.databasesAssign.assign`: never called. WordPress security-measure and licence procedures: one staff call.

Limits: logging is best effort and drops rows when the pool is busy. Plain HTTP routes (test-connection, phpMyAdmin proxy, download file, websocket) are not in this table. Cloud Run request logs and JetBackup's own logs on Orion need someone with GCP and Orion access. Confirm that production writes to this same database.

## The patch

Deny by default:
- `NPANEL_NISC_BACKUP_ENABLED` must be exactly `true` or every `niscBackup.*` procedure returns SERVICE_UNAVAILABLE before any check or upstream call.
- `NPANEL_INFRA_ADMIN_USER_IDS` and `NPANEL_INFRA_OWNER_USER_IDS` (comma-separated user ids). Unset means nobody. A listed user must also be active, agency staff, using a browser session (no API key, no impersonation). Owners also need a session verified with two-factor authentication.
- Owner only: master key, disaster recovery exit, agreement, every delete, manage, install, uninstall, update, reassign and clear. Admin: reads, running jobs, restores and downloads.
- `factoryReset` is refused in the router and in the JetBackup client.
- Customers use `customerBackups.listForSubscription`: read-only, bound to one subscription with `hosting.backups`, account matched by exact domain on the server.

## Deployment plan

Chosen path: ship `npanel-ai-updates` through staging. A patch of only these files does not apply cleanly to production (20 files conflict, and production lacks the WordPress, VPS-ticket and FTP fixes from `f53f10fa`). The branch also carries the SEO work and migrations 0089 and 0090. Merging to `staging` deploys staging and runs those migrations there first.

Then, in this order:
1. Before deploy, on both `npanel-server-*` services (env merge keeps them): leave `NPANEL_NISC_BACKUP_ENABLED` unset; set `NPANEL_INFRA_ADMIN_USER_IDS` and `NPANEL_INFRA_OWNER_USER_IDS` to the agreed user ids; confirm the owners have two-factor turned on; remove `PLESK_XML_PASSWORD`; confirm `PLESK_PUBLIC_HOSTNAME` is unset or `orion.nisccloud.com` (phpMyAdmin now verifies TLS); confirm `KENIC_EPP_REJECT_UNAUTHORIZED` is not `false`.
2. Deploy to staging. Check: signed-out `GET /api/plesk/test-connection` returns 401; a customer hosting page shows "Backups are temporarily unavailable"; an infra admin sees backups after setting the switch on staging only; first VPS console connection asks to confirm the fingerprint.
3. Deploy to production. Repeat the 401 check against the direct `run.app` URL.
4. Turn backups back on (`NPANEL_NISC_BACKUP_ENABLED=true`) only when the owners agree.
5. Rotate `PLESK_SECRET_KEY` and the Hivelocity key with the infrastructure owner, since both were reachable through the flaws. Not done here.

Stopgap if a deploy cannot happen today: removing `PLESK_SECRET_KEY` from the Cloud Run services stops every JetBackup and Plesk call, and breaks all hosting features.

## Rollback plan

- Redeploy the previous Cloud Run revision (`gcloud run services update-traffic npanel-server-production --to-revisions=PREVIOUS=100`). This reopens every flaw, so use it only for an outage and keep `PLESK_SECRET_KEY` removed while rolled back.
- No database migration in option 1. VPS host-key pins live in Redis under `vps:ssh-host-key:*` and can be left or deleted.
- If phpMyAdmin fails TLS after deploy, fix the hostname setting. Do not turn verification off.

## Tests

- `packages/api/src/lib/infra-access.integration.test.ts`: 19 tests. Unauthenticated, customers, cross-tenant, restricted staff, unlisted super admin, suspended, impersonated, API key, infra admin, infra owner with and without two-factor. Every refusal also checks that JetBackup and Plesk mocks received no call.
- `packages/api/src/lib/vps-ssh-host-key.test.ts`: 3 tests, including fingerprint parity with `ssh-keygen`.
- `apps/server/src/api/infra-http-auth.integration.test.ts`: the four diagnostic routes return 401 and make no outbound request.
