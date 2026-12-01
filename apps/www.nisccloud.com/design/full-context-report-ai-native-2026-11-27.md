# Nisc Cloud: full context report (AI-native audit, Phase A and B deliverables)

Prepared 27 November 2026 for writing the next implementation brief. It covers the company, the codebase, decisions already made, what has been built, what the code really supports, open decisions and remaining work.

---

## 1. Company and positioning

- **Brand:** Nisc Cloud. **Legal entity:** Nisc Cloud Limited (Kenya). There must be no current corporate reference to "Nisc Group".
- **What it is:** a product-led cloud hosting and business technology company, evolving into an AI-native, outcome-driven technology platform.
- **Commercial model, built progressively:**
  1. Self-service products
  2. AI-powered automation ("AI Autopilot")
  3. Expert-managed services
  4. Professional implementation and specialised services
- **Audiences:** businesses, enterprises, agencies and developers. Kenya first; prices in KES (USD for some visitors), 16% VAT added on top. Payment by M-Pesa and card (Paystack).
- **Credentials shown on the site:** CA licensed, KeNIC accredited, ODPC registered.
- **Control panel:** nPanel (`npanel.nisccloud.com`), where customers buy, manage and get billed for everything.
- **AI assistant:** Zepo AI. The codebase spells it "zeepo" internally. The public name is "Zepo AI".

### Product names (customer-facing; URLs and internal IDs unchanged)

| Family | Product | URL |
|---|---|---|
| Cloud & Infrastructure | Web Hosting | `/hosting/web-hosting` |
| | WordPress Hosting | `/hosting/wordpress` |
| | Agency Hosting | `/hosting/agency` |
| | Domains & DNS | `/hosting/domains` |
| | SSL Certificates | `/hosting/ssl` (`/security/ssl` now redirects here) |
| Compute | Cloud Instances (VPS) | `/hosting/vps` |
| | Dedicated Compute (VDS) | `/hosting/vds` |
| | Bare Metal (dedicated physical servers) | `/hosting/dedicated-servers` |
| Email & Collaboration | Nisc Mail (business email) | `/hosting/email` |
| | Enterprise Hybrid Email | `/hosting/hybrid-email` |
| | Microsoft 365 | `/hosting/microsoft-365` |
| | Google Workspace | `/hosting/google-workspace` |
| Marketing & Growth | SEO & AI Search Optimization | `/services/seo-ai-search` |
| | Nisc Outreach (email marketing) | `/services/email-marketing` |
| AI & Automation | Zepo AI | `/services/zepo-ai` |
| | AI Website Builder (coming soon, waitlist) | `/services/ai-website-builder` |

Managed and professional services: paid ads, social media, website design, ecommerce, brand identity, custom software, website maintenance, malware removal.

---

## 2. Codebase and environment

- **Monorepo:** `nPanel`, GitHub `githubnisccloud/nPanel` (remote `origin`). A second remote, `source`, must not be pushed to unless asked.
- **Development branch:** `npanel-ai-updates`. Never develop on `main`. Back up the ignored env files before switching branches: `apps/server/.env`, `apps/web/.env`, `apps/www.nisccloud.com/.env`. Never commit them.
- **Apps and packages:**
  - `apps/www.nisccloud.com`: the marketing site (Vite + React SPA, Tailwind v4, deployed on Vercel).
  - `apps/web`: the nPanel dashboard.
  - `apps/server`: the API server and workers.
  - `packages/api`: tRPC routers and business logic.
  - `packages/db`: Drizzle schema.
- **How the marketing site is built:**
  - `scripts/prerender.ts` writes static HTML for every public route (57 routes): title, description, canonical, JSON-LD and rendered content.
  - `vercel.json` is generated from `src/lib/public-routes.ts` by `scripts/vercel-routes.ts`.
  - Brand placeholders in `index.html` are filled from `src/lib/brand.ts`.
- **Prices:** come from the nPanel catalogue through public tRPC procedures. The marketing site must not hardcode prices.
- **Checks:**
  - Typecheck: `bunx tsc --noEmit -p tsconfig.app.json` and `-p tsconfig.node.json`
  - Tests: `bun test src/lib`
  - Build: `bun run build`
  - Routes: `bun scripts/vercel-routes.ts --check`
- **Changelog rule:** every change gets a dated bullet appended to `NISC-CLOUD-WEBSITE-STRATEGY.md`.

---

## 3. Standing rules for any brief

1. No production deployment, and no sitemap resubmission, without explicit approval.
2. No live payment transactions. No changes to production pricing, product contracts, customer records or production databases.
3. No unauthorised CRM changes, production infrastructure changes or client subdomain changes.
4. In Vercel, never use "Disconnect Domain" or "Remove".
5. Do not change product identifiers, URLs, checkout, billing or provisioning behaviour.
6. No invented prices, stats, features, plans or customer results. Claims must be verifiable in code or confirmed by the owner.
7. Stay on the existing branch. Inspect before changing. No redesigns, new architecture, duplicate components, new dependencies, cosmetic-only changes or fake features.
8. Ask the owner before changing anything they previously approved, kept or reversed.
9. Commit only when asked. Never commit env files or build output.
10. Work in phases with screenshots, and report changed files and proposed commit boundaries.

---

## 4. Owner-approved decisions (do not change without asking)

- **Hero:** the original centred design, without the nPanel illustration.
  - Headline: "Get online. Reach more customers. **Do more with AI.**" Full width, `type-display` at 40/58/70/78px.
  - Supporting line: "Host your websites, run your business email, power your marketing and automate everyday work, all from one powerful platform built to grow your business."
  - Second line: "Take control yourself, put AI to work or access on-demand expertise."
  - CTAs: **Get Started** (`/pricing`) and **Explore Products** (`#products`).
  - Audience line: "Built for businesses, enterprises, agencies and developers."
  - Customer logos inside the hero, labelled "Trusted by small to enterprise businesses".
  - A small credential pill under the navbar with CA, KeNIC and ODPC. The large accreditation band was removed.
- **No "Sample" or "Illustrative" labels** on dashboard previews, and no disclosure text. Keep the realistic numbers in the previews.
- **Homepage order:**
  1. Hero
  2. "Start with your goal / What do you want to do?" (compact icon cards plus a managed-services row)
  3. Meet nPanel ("Your digital operation. One connected workspace." / "Manage the services you use, work with your team and keep customer accounts organized through nPanel.")
  4. Product families
  5. Domain search
  6. Featured marketing
  7. Zepo AI
  8. Three ways to work
  9. Audiences
  10. Customer stories (real `/work` projects only)
  11. Security
  12. FAQ
  13. Closing
- **Navigation:**
  - Products: Cloud & Infrastructure, Email & Collaboration, Marketing & Growth, AI & Automation.
  - Solutions: the old two-column layout, "By requirement" first and "By customer" below. Creative Production is left out.
- **Analytics:** gtag.js with Google Consent Mode v2 only (`G-R0Z4J1L6WS`). No Google Tag Manager.
- **Microsoft 365, Google Workspace and Agency Hosting** are to be sold through the real cart once KES prices exist; prices are pending from the owner.
- **Hybrid email calculator** must be labelled as an estimate.
- P6 is a listing pack. Work proceeds in phases with screenshots.

---

## 5. Deliverables completed

### Phase A (committed as `2cc632c7` on `npanel-ai-updates`, not deployed)

- Brand and legal name in one config. New positioning in `llms.txt` and `humans.txt`.
- gtag-only analytics with Consent Mode. A test fails if GTM returns.
- New navigation and Compute naming.
- Homepage rebuilt into the order above. Build/Run/Grow removed from the homepage. Placeholder testimonials deleted.
- The chat bubble moves above the cookie banner.

### Phase A corrections and Phase B (built 27 November 2026, uncommitted)

1. **Hero copy:** the owner's exact text, also in the no-JavaScript fallback.
2. **Meet nPanel** moved to third place.
3. **Goal cards:** placeholder price text replaced with "View plans" or "View prices" links. Managed services say "Quoted to your scope". Coming-soon items say "Not yet available".
4. **Three ways to work** (homepage):
   - Cards:
     - **Self-service**: "Take control of your technology using nPanel."
     - **AI Autopilot**: "Delegate supported tasks and automate repetitive workflows using AI and authorized automation."
     - **Expert-managed**: "Access professional management, execution and specialized expertise."
   - A per-product table that lists only modes the platform supports today.
   - Professional services linked separately.
   - Autopilot note: "Available on supported products only. AI does not buy, change or send anything on its own."
5. **SSL duplicate resolved:** `/security/ssl` (contact form only) permanently redirects (308) to `/hosting/ssl`, which goes to the cart. The old page, route, metadata, sitemap entry and `llms.txt` entry were removed, and links were updated.
6. **Cart noindex:** `/cart` sends `X-Robots-Tag: noindex, nofollow` on Vercel and the Bun server.
7. **Prices visible to crawlers:**
   - The prerender reads six public catalogue procedures once per build: hosting, WordPress, email, SEO, social and email marketing.
   - Plan cards render real KES prices with "Billed monthly · excl. 16% VAT" and "Renews at…" in the static HTML. Browsers still load live prices.
   - Build result: catalogue 6/6, 57/57 routes.
   - Product and Offer price structured data was **not** added, because a build-time snapshot can go stale after a price change.
8. **Wrong hardcoded prices removed:** the Web Hosting FAQ named "Launch 149 / Grow 249 / Accelerate 799". The catalogue has Starter 149/month, Basic 3,899/year, Deluxe 833.4/month and Ultimate 1,199/month. The FAQ now points to the live plan cards.
9. **Compute family:**
   - One shared comparison table (Web Hosting, Cloud Instances (VPS), Dedicated Compute (VDS), Bare Metal) with rows for best for, resources, operating system, access, who manages it, deployment and bandwidth. It replaced three near-duplicate tables.
   - VDS and Bare Metal catalogue cards changed from "Get a quote" to "View plans". All three compute products already buy through the cart from live Hivelocity inventory.
10. **Hybrid email cost estimate** at `/hosting/hybrid-email#estimate`:
    - Editable inputs: vendor and plan, total users, users who need the full suite, US$ licence price (pre-filled from the vendor list price checked 8 November 2026), and KES per US$ (pre-filled from the live exchange rate).
    - Nisc Mail cost comes from live catalogue mailbox bundles: Basic KES 320/month for 10 mailboxes, Standard 500/month for 20, Corporate 12,000/year for 100.
    - Output: monthly all-suite figure versus hybrid figure, with the breakdown. It says when hybrid is not cheaper.
    - It is labelled as an estimate, not a quotation or a promise of savings, and excludes VAT, migration, routing and support.
    - CTAs: "Get an annual quotation" and "Buy Nisc Mail online". The product CTA is now "Estimate Your Costs".
    - Mail routing was not touched.
11. **Documents** in `apps/www.nisccloud.com/design/`:
    - `phase-b-commercial-requirements-2026-11-27.md`
    - `ai-native-architecture-assessment-2026-11-27.md`
    - `release-verification-checklist-2026-11-27.md`
    - this report

### Verification

- Typecheck clean. 11/11 tests pass. `vercel.json` is in sync.
- Production build: 57/57 routes prerendered, catalogue 6/6.
- Screenshots taken of the hero (desktop and mobile), nPanel section, three ways to work, compute comparison, hosting catalogue and hybrid estimate.

---

## 6. AI-native audit: what the code supports

**Summary:** purchase and provisioning automation is strong. AI is assistive, not autonomous.

### Platform capabilities

| Capability | Status | Detail |
|---|---|---|
| Scheduled workflows | Partial | One recurring job: daily renewal reminders (Upstash QStash). One-off delayed sends for social posts and campaigns the user schedules. SEO rank-tracker schedules are stored but never run automatically |
| Event-driven workflows | Yes | Webhooks for M-Pesa, Jenga, Paystack, Resend, SNS and Replicate. 15 queue workers with idempotency |
| Background execution | Partial | Only user-started image, video, audio and email-design generation. No long-running agent tasks |
| Organisation context for AI | Weak | Zepo AI only knows the user's name and email plus the team name and currency |
| Brand information | Partial | A brand kit (logo, colours, fonts) exists but is used only by the email builder. No stored brand voice or company profile |
| AI tools | Yes, read-mostly | Zepo AI (Anthropic Claude Sonnet 4.5) reads domains, hosting, servers, plans, campaigns and SEO data. Its only writes are `create_support_ticket` and `submit_creative_brief`. It also creates documents, presentations and images and searches the web. It cannot buy, provision, change DNS, send campaigns or publish |
| Tenant isolation | Yes | Team-scoped queries and membership checks. The staff-only SEO Suite does not filter by team |
| Permissions | Yes | Module permissions (none/read/write), agency roles, denial log |
| Approval before AI acts | Not found | Approvals exist only for human creative briefs and assets |
| Spend limits | Yes | Token wallets and ledger, balance check before each turn, welcome grant of 300 tokens. An SEO budget alert is stored but never checked |
| Verification of AI output | Partial | Email HTML is validated and sanitised. No checks on AI text |
| Audit logs | Yes | Every API call is logged, plus AI tool invocations and more than 60 activity-log tables |
| Retry | Partial | Per-job queue retries and a circuit breaker |
| Escalation to humans | Yes | AI-created support tickets and a full ticket system |
| Rollback | Partial | Email-builder undo; scheduled posts and campaigns can be cancelled. No undo for AI actions |
| Usage billing | Partial | Prepaid Zepo token packs (US$7/500, US$18/1,500, US$55/5,000) and subscription usage allowances. No metered invoicing |
| Public API | Partial | `npanel_sk_` API keys with per-procedure permissions over tRPC. No public docs |
| MCP | Not in nPanel | nPanel only manages users of an external Mail MCP service, and only super-admins can |

### Per-product operating modes

| Product | Self-service | AI-assisted | AI with approval | Authorised autonomous | Expert-managed |
|---|---|---|---|---|---|
| Web Hosting / WordPress (Plesk) | Yes, auto-provisioned after payment | Zepo AI lookups | No | No | Website maintenance service |
| Nisc Mail | Yes | Zepo AI lookups. Inbox AI not found in this repo | No | No | Migration |
| Domains (OpenProvider, KENIC) | Yes, automated | Availability checks | No | No | No |
| SSL | Checkout only, **no issuance code**, prices hardcoded on the site | No | No | No | Manual installation by staff |
| VPS / VDS / Bare Metal (Hivelocity) | Yes, automated deploy | Zepo AI lookups | No | No | "Server management" add-on at checkout where the inventory offers it |
| SEO & AI Search | Search Console and GA4 reports dashboard | No. AI recommendations are a placeholder | No | No | **Yes.** The SEO Suite (audits, keywords, backlinks, rank tracking, AI visibility across ChatGPT, Claude, Gemini and Perplexity) is staff-only |
| Nisc Outreach (AWS SES) | Campaigns, audiences, reports | AI email-builder drafts the design, subject and preheader | No | Sends the user schedules only | Not found as a product |
| Social media | Scheduled publishing to Meta, Instagram and LinkedIn | No | No | Posts the user schedules only | Yes, managed plans |
| Zepo AI | Yes | Yes | No | No | Escalation to support |
| Microsoft 365 / Google Workspace | Quote only. No backend or catalogue product | No | No | No | Quoted |
| Agency Hosting | Quote only. A `RESELLER_HOSTING` type exists, but no plan | No | No | No | Quoted |

### Claims the code does not support (avoid them in copy)

- Autonomous or scheduled AI agents, or "AI runs your business".
- AI taking actions, even after approval.
- AI that remembers your brand voice or company.
- An MCP server hosted by nPanel, or customers setting up Email MCP themselves (super-admin only today).
- AI SEO recommendations, or customer self-serve SEO audits and AI-visibility tools.
- Email automation sequences or drip flows, an AI spam checker, or "AI suggests what to send". These are listed in the Outreach catalogue seed but not built.
- Automated SSL, Microsoft 365, Google Workspace or reseller provisioning.
- Zepo reading or summarising your inbox. It isn't in this repo, so confirm with the owner whether it lives in a separate Nisc Mail app.

### Gap analysis, in the order that would unlock real AI Autopilot

1. **Action tools with an approval gate.** Zepo proposes, the user approves, the system executes through the existing routers, and the tool-invocation log is the audit trail.
2. **Organisation profile.** Store a company profile and brand voice per team, reuse the brand kit, and feed it to Zepo.
3. **Scheduler for recurring AI work.** Run SEO rank tracking from the stored schedules, check alerts and budgets, and send recurring summaries. QStash is already in place.
4. **Authorisation policies.** Per-team spend caps and allowed action types for work without approval.
5. **Verification and rollback** for AI actions.
6. **Customer-facing SEO Suite:** team scoping first, then a read-only customer view.
7. **Catalogue claims:** fix the Outreach seed claims or build those features.
8. **SSL:** fulfilment automation and catalogue-driven prices.
9. **Self-service Email MCP:** a customer-scoped route.

---

## 7. Catalogue facts (live public endpoints, read 27 November 2026)

- **Public pricing procedures:**
  - `products.getHostingPlansForPricing`, `getWordPressPlansForPricing`, `getEmailHostingPlansForPricing`
  - `getSeoPlansForPricing`, `getNiscEmailMarketingPlansForPricing`, `getSocialMediaPlansForPricing`
  - `getZeepoAiTokenPacksForPricing`
  - `hivelocity.publicGetVpsPlans`, `publicGetVdsPlans`, `publicGetDedicatedServerPlans`
  - `publicPricing.getExchangeRatesPublic`
- **Web Hosting:** Starter 149/month, Basic 3,899/year, Deluxe 833.4/month, Ultimate 1,199/month (KES).
- **Nisc Mail:** Free (1 mailbox), Basic 320/month (10 mailboxes), Standard 500/month (20), Corporate 12,000/year (100).
- **Nisc Outreach:** Starter 1,999, Growth 4,999, Pro 9,999 KES/month.
- **SEO:** the catalogue returns only the **retired** Starter 9,999, Growth 24,999 and Pro 59,999. The site sells `nisc-seo-reports-plan-essentials` and `-search-growth`, so **the live SEO page cannot load prices and SEO cannot be bought online.** Release blocker; fix in nPanel admin.
- **Zepo tokens:** US$7, 18 and 55 packs.
- **Fields:** the catalogue has one price and billing cycle per plan, with no introductory or renewal price fields. Renewal is shown as the same price.
- **Compute:** live Hivelocity inventory plus margin. All three compute products are purchasable.
- **Microsoft 365, Google Workspace and Agency Hosting:** no catalogue products. The site shows vendor USD list prices and asks for a KES quote.

---

## 8. Analytics and SEO findings

- **gtag:**
  - Loads on every visit with consent default denied. Accepting grants consent.
  - One page view per route change.
  - The security policy allows the Google domains.
  - Custom events include `hero_get_started_click`, `goal_action_click`, `add_to_cart`, `checkout_start`, `checkout_success`, `checkout_failure`, `payment_initiated`, `contact_form_submit_success`, `proposal_form_submit_success`, `domain_search` and `hybrid_estimate_quote_click`.
  - There are no GA4 `purchase` or `generate_lead` events, so GA4 key events must map to the names above. No Google Ads conversion ID is set.
- **`origin/main` reintroduces Google Tag Manager** (commit `9b1fb93f`) in `index.html`, `security-headers.ts` and `vercel.json`.
  - On merge, keep the branch versions of those three files.
  - Keep `main`'s new `/work` projects and images and its `--strictPort` change.
- **Prerender** gives every route its own title, description, canonical and JSON-LD.
- **The nPanel dashboard** has no `robots.txt` and no noindex on its sign-in pages. This is an open decision.
- **Blog content** still quotes "KES 350/mo" hosting prices (Phase D item).
- **Dead code:** `BentoFeatures.tsx` and `SecuritySslSection.tsx` are unused.

---

## 9. Open decisions for the owner

1. **Zepo inbox claim** ("reads, summarises and drafts your email") on the Zepo page, Platform page and homepage goal panel. Is this real in a separate Nisc Mail app, or should it be removed?
2. **Email MCP:** should the site say Nisc Cloud staff set up the connection, since it is super-admin only today?
3. **"Agentic email marketing"** tagline for Nisc Outreach: change to "AI email marketing"?
4. **SEO catalogue:** publish Search Essentials and Search Growth in nPanel admin.
5. **Microsoft 365, Google Workspace and Agency Hosting:** distributor or reseller route, vendor SKUs, supplier cost, KES prices, term options, FX risk, and agency tier resources. See the commercial requirements document.
6. **Dashboard sign-in pages:** add noindex?
7. **Search Console:** request removal of `staging.nisccloud.com`. This needs the owner's Google sign-in.

## 10. Release blockers

- SEO plans missing from the catalogue (see above).
- Merge with `main` must drop Google Tag Manager.
- M-Pesa renewal path not yet verified (flagged in the earlier audit).
- SSL checkout: confirm the cart accepts the hardcoded SSL plan IDs and that staff are notified to issue certificates.
- The full release checklist (checkout, M-Pesa, CRM, activation, provisioning, analytics) must be ticked on a Vercel preview. **Release not approved.**

## 11. Remaining work

- **Phase B1 (pending the decisions in section 9):** rewrite the SEO & AI Search, Nisc Outreach and Zepo AI pages. Each needs:
  - outcome, real functionality, target customers and use cases
  - interface demos and automation, stated honestly
  - integrations, plans and pricing, an activation CTA
  - an optional managed-service `#managed` anchor
  - FAQ and metadata
  - SEO presented as expert-managed plus a reports dashboard
  - Zepo as an assistant with account knowledge and escalation, not an autonomous agent
- **Phase B (other):** Microsoft 365, Google Workspace and Agency Hosting in the cart once prices exist. Review Web Hosting, WordPress, Domains, Business Email and SSL page copy.
- **Phase C:** managed and professional services pages. Enterprise, Agency, Developer and Trust pages. Corporate pages (About, Services, Careers, Work, Platform) still use the old Build/Run/Grow wording.
- **Phase D:** technical SEO, image optimisation, the duplicate Ashut image, long blog titles, sentence-case headings, accessibility and performance pass, the P6 listing pack.
- **Platform roadmap** (separate from the website): the gap analysis in section 6.

---

## 12. Changed files (uncommitted) and proposed commits

| # | Commit | Files |
|---|---|---|
| 1 | Phase A corrections | `index.html`, `src/pages/_components/home/HomeHero.tsx`, `src/pages/_components/home/goal-cards.tsx`, `src/pages/Index.tsx` (section order) |
| 2 | Three ways to work | `src/components/choose-how-you-work.tsx`, `src/pages/Index.tsx` |
| 3 | SSL redirect and cart noindex | `src/lib/public-routes.ts`, `src/App.tsx`, `src/lib/route-meta.ts`, `src/lib/product-names.ts`, `src/pages/_components/Footer.tsx`, `src/pages/dev/*`, deleted `src/pages/security/ssl/page.tsx` and `src/pages/security/_components/SecurityCTA.tsx`, `public/sitemap.xml`, `public/llms.txt`, `scripts/vercel-routes.ts`, `server.ts`, `vercel.json` |
| 4 | Build-time catalogue prices | `scripts/prerender.ts`, `src/entry-server.tsx`, `src/lib/vps-plans-api.ts`, `src/pages/hosting/_components/HostingPlansPricingSection.tsx`, `src/pages/services/seo-ai-search/_components/use-seo-plans.ts`, `src/pages/hosting/shared/page.tsx` (FAQ) |
| 5 | Compute family | `src/pages/hosting/_components/ComputeComparison.tsx` (new), `cloud-catalog.ts`, the `vps`, `vds` and `dedicated-servers` pages and content files |
| 6 | Hybrid email estimate | `src/lib/hybrid-email-estimate.ts` and its `.test.ts` (new), `src/pages/hosting/hybrid-email/_components/HybridCostEstimate.tsx` (new), `src/pages/hosting/hybrid-email/page.tsx`, `src/pages/_components/LicencePlansSection.tsx` (exports `LICENCE_VENDORS`), `src/lib/product-names.ts` (CTA) |
| 7 | Documents and changelog | `design/*.md`, `NISC-CLOUD-WEBSITE-STRATEGY.md` |

All paths are relative to `apps/www.nisccloud.com/`, except `NISC-CLOUD-WEBSITE-STRATEGY.md`, which is at the repo root.

---

## 13. Notes for writing the next brief

- Name the branch (`npanel-ai-updates`) and repeat the standing rules from section 3.
- List the owner-approved items from section 4 as "keep unless asked".
- Reference the operating-modes table in section 6 and require copy to stay within it.
- Give answers to the open decisions in section 9, or ask the agent to pause on them.
- Ask for the same report shape:
  - changes by product and route
  - before and after screenshots
  - capability evidence
  - pricing and catalogue requirements
  - automation matrix and gaps
  - SEO, prerender and analytics checks
  - tests and results
  - outstanding decisions and release blockers
  - remaining phases
  - changed files and commit boundaries
