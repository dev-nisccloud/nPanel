# AI-native architecture assessment (read-only)

27 November 2026. Evidence came from reading `packages/api`, `packages/db`, `apps/server` and `apps/web` on `npanel-ai-updates`. Nothing was changed or rebuilt. Paths are relative to the repo root, with `api/` meaning `packages/api/src/`.

## Summary

The platform automates **purchase and provisioning** well: payment webhooks feed order processing for Plesk hosting, mail, OpenProvider and KENIC domains, and Hivelocity servers. It runs **sends the user schedules** (campaigns, social posts) and one **daily renewal-reminder** job.

**AI is assistive, not autonomous.** Zepo AI is a chat assistant with mostly read-only tools. Its only write actions are opening a support ticket and submitting a creative brief. There is no approve-then-execute flow, no scheduled AI work, no stored company profile or brand voice for the AI, and no MCP server hosted by nPanel.

## Capability check

| Capability | Status | Evidence |
|---|---|---|
| Scheduled workflows | Partial | One recurring QStash schedule for renewal reminders (`api/lib/qstash/subscription-renewal-reminders.ts`). One-off delayed sends (`content-calendar.ts`, `campaign-send.ts`). SEO rank-tracker `nextRunAt` is stored but nothing reads it |
| Event workflows | Yes | M-Pesa, Jenga, Paystack, Resend, SNS and Replicate webhooks (`apps/server/src/create-app.ts`). 15 QStash workers. Idempotency (`api/lib/webhook-idempotency.ts`) |
| Background execution | Partial | User-started image, video, audio and email-design jobs (`api/lib/qstash/zeepo-agent.ts`, `email-builder-ai.ts`). No long-running agent tasks |
| Organisation context | Partial | Zepo AI's prompt holds the user and team name, slug and currency only (`api/routers/zeepo-ai/prompts.ts`) |
| Brand information | Partial | Brand kit per team (`neb_brand_kit`) used only by the email builder |
| AI tools | Yes, read-mostly | `api/routers/zeepo-ai/ops-tools.ts`. Writes: `create_support_ticket`, `submit_creative_brief` |
| Tenant isolation | Yes | `teamId` scoping, `assertUserIsTeamMember`, team permission asserts. The staff-only SEO Suite does not filter projects by team |
| Permissions | Yes | Module permissions (none/read/write) and agency RBAC, with a denial log |
| Approvals | Human only | Creative briefs and asset versions. No approval gate for AI actions, because there are none |
| Spend limits | Yes | Token wallets and ledger, balance check before each turn, 25-token minimum, welcome grants. The SEO budget alert is saved but never checked |
| Verification | Partial | Email HTML validation and sanitising. Pricing fields stripped from tool output. No checking of AI-written text |
| Audit logs | Yes | `api_request_log` for every tRPC call. `zeepo_ai_tool_invocation`. More than 60 activity-log tables |
| Retry | Partial | QStash retries per job (SEO 1, AI email 0). Circuit breaker |
| Escalation | Yes | AI-created support tickets. Guest support stream |
| Rollback | Partial | Email-builder undo and redo. Scheduled posts and campaigns can be cancelled. No undo for AI actions |
| Usage billing | Partial | Prepaid token packs and subscription usage allowances. No metered invoicing |
| API | Partial | `npanel_sk_` API keys with per-procedure permissions over tRPC. No public documentation |
| MCP | No | nPanel only manages users of an external Mail MCP service, and only super-admins can do it (`api/routers/mail-mcp.ts`) |

## Automation matrix

| Product | Manual self-service | AI-assisted | AI with approval | Authorised autonomous | Expert-managed |
|---|---|---|---|---|---|
| Web Hosting | Yes, provisioned after payment | Zepo AI lookups | No | No | Website maintenance (service) |
| WordPress Hosting | Yes. WP Toolkit auto-updates are a Plesk setting | Zepo AI lookups | No | No | Website maintenance (service) |
| Business Email (Nisc Mail) | Yes | Zepo AI lookups. Inbox AI not found in this repo | No | No | Migration (service) |
| Domains | Yes, OpenProvider and KENIC | Availability checks in Zepo AI | No | No | No |
| SSL | Checkout only. **No issuance code found** | No | No | No | Installation by staff (manual) |
| Cloud Instances (VPS) | Yes, Hivelocity | Zepo AI lookups | No | No | Server-management add-on where the inventory offers it |
| Dedicated Compute (VDS) | Yes | Zepo AI lookups | No | No | As VPS |
| Bare Metal | Yes | Zepo AI lookups | No | No | As VPS |
| SEO & AI Search | GSC and GA4 reports | No. `generateRecommendations` is a placeholder | No | No | **Yes**: the SEO Suite (audits, rankings, AI visibility) is staff-only |
| Nisc Outreach | Yes, SES campaigns and audiences | AI email-builder drafts | No | User-scheduled sends only | Not found as a product |
| Social media | Scheduled publishing | No | No | User-scheduled posts only | Yes, managed plans |
| Zepo AI | Yes | Yes | No | No | Escalation to support |
| Microsoft 365, Google Workspace | Quote only | No | No | No | Quoted |
| Agency Hosting | Quote only (`RESELLER_HOSTING` enum, no plan) | No | No | No | Quoted |

## Gaps, in the order they would unlock "AI Autopilot"

1. **Action tools with an approval gate.** Zepo AI proposes an action (renew a domain, add a DNS record, schedule a campaign). The user approves it in nPanel, then the system executes it through the existing routers, with the `zeepo_ai_tool_invocation` row as the audit trail.
2. **Organisation profile for AI.** A stored company profile and brand voice per team, reusing the brand kit, injected into Zepo AI prompts.
3. **Scheduler for recurring AI work.** A consumer for SEO rank-tracker `nextRunAt`, the SEO alert and budget checks, and recurring report summaries. QStash schedules already exist.
4. **Authorisation policies.** Per-team limits on what may run without approval (spend cap, action types), checked before execution. Token wallets already exist.
5. **Verification and rollback for AI actions.** Post-action checks (DNS resolves, campaign queued) and reversible actions where possible.
6. **Customer-facing SEO Suite.** Team-scoped project access (fix `getProjectOrThrow`), then a read-only customer view.
7. **Catalogue claims.** The Nisc Outreach seed lists an "AI subject line writer and spam checker" and "AI suggests what to send" (`apps/server/src/scripts/seed-nisc-email-marketing-product.ts`), which were not found in code. Fix the catalogue or build them.
8. **SSL fulfilment.** Issuance and installation are manual, and the website's SSL prices are hardcoded (`src/lib/service-packages.ts`) rather than coming from the catalogue.
9. **MCP.** If "Email MCP" is meant to be self-service, the Mail MCP user management needs a customer-scoped route. It is super-admin only today.

## What the website now says

The homepage "Three ways to work" section lists AI Autopilot only where the evidence above supports it: Zepo AI drafts and account answers, Outreach AI drafts plus sends on the user's schedule, and renewal reminders. It states "AI does not buy, change or send anything on its own." SEO is presented as expert-managed with a self-service reports dashboard.
