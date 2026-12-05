# P0 security remediation, 5 Dec 2026

Status: patch written and tested locally on branch `npanel-ai-updates`. Not committed, not pushed, not deployed.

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

The patch does not apply cleanly to production: 20 files conflict, and production lacks `wp-access.ts` and the other fixes in `f53f10fa`. Choose one:

1. Hotfix branch from `origin/production` (recommended): port this patch plus the WordPress, VPS-ticket and FTP fixes from `f53f10fa`, nothing else. No migration.
2. Ship `npanel-ai-updates` through staging. Carries 25 commits, including SEO features and migrations 0089 and 0090.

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
