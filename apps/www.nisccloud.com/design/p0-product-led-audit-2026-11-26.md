# Nisc Cloud P0 audit: product-led repositioning (26 Nov 2026)

Audit only. Nothing in this report has been implemented, deployed, re-priced or changed in a database. Each recommendation needs approval first.

## 1. How this audit was done

| Source | What was checked |
|---|---|
| Live site `https://www.nisccloud.com` | 82 URLs fetched: every route in `src/lib/public-routes.ts`, every sitemap URL, 22 legacy and variant URLs. Status, redirect, title, description, canonical, robots, H1, word count, uptime claims, phone numbers, crawler-visible prices, "Loading" states, JSON-LD types. |
| Google Search Console | Domain property `sc-domain:nisccloud.com` (137 indexed, 688 not indexed) and URL-prefix property `https://nisccloud.com/` (75 indexed). Full indexed URL list and the reasons behind "not indexed". |
| Public search results | What Google and other engines currently show for Nisc Cloud. |
| Browser (real Chrome) | Homepage and pricing on desktop (light) and mobile (dark): tag loading, consent state, pricing API timing, duplicate CTAs. |
| Source code | `origin/main` (what is live), the local `npanel-ai-updates` working copy, and `packages/api` routers for product readiness. |

**Limits of this pass**
- Screenshots were taken for the homepage and pricing only (desktop light, mobile dark). The full set (60 routes × desktop/mobile × light/dark = 240 captures) is not done. This environment has no headless browser, so it needs a scripted Playwright run (section 11, step 9).
- Checkout, payment, entitlement and provisioning were not run end to end. No safe test environment or test credentials were available, and the brief rules out live purchases. Their readiness in section 7 comes from code review and earlier session testing.
- After about 80 requests sent with a Googlebot user agent, Vercel's bot protection began challenging this machine. That was caused by the audit crawl and is not a site fault. All crawl data had already been collected.

## 2. Executive summary: the P0 findings

1. **The new site is almost entirely missing from Google.** Of the roughly 60 new pages, only 3 are indexed: `www/`, `www/security/email` and `nisccloud.com/security/email`. The rest of what Google has indexed is the old PHP site, the old WHMCS client area, and staging or client sites on subdomains.
2. **Canonical and redirect point opposite ways.** `nisccloud.com` redirects with a 308 to `www.nisccloud.com`, but every canonical tag, the sitemap, JSON-LD, `llms.txt` and `SITE_ORIGIN` say `https://nisccloud.com`. Google is told "the real page is the non-www one", follows it, and gets sent back to www. Search Console shows 122 "Page with redirect" and 87 "Alternative page with proper canonical tag" results.
3. **Legacy URLs are blocked, not redirected.** Every `.php` URL (`index.php`, `web-hosting.php`, `about-us.php`, `dedicated-hosting-servers.php`, `cart.php?...` and others) hits a Vercel firewall challenge and returns 403. Google keeps the old snippets: "Web Hosting & Digital Marketing Agency in Kenya", 2023 prices, and a banner reading "We are currently experiencing an unexpected data center-level issue that has impacted websites and emails, including backups." This is the main source of agency-led and damaging search results.
4. **Staging and client sites are indexable under nisccloud.com.** `staging.nisccloud.com` (a full copy of the marketing site with `index, follow`), `cruises-staging.nisccloud.com`, `multiscope.nisccloud.com`, `makoyetu.nisccloud.com` (alcohol product pages) and `jmainapme.nisccloud.com` all appear in the index or crawl reports.
5. **Pricing is invisible to crawlers.** `/pricing` contains no prices in its HTML, only "Loading current prices". In a real browser the prices arrive about 1.1 seconds later from `products.getHostingPlansForPricing`. The API works; crawlers and AI answer engines just never see a price.
6. **Analytics is set up twice, and neither setup works.** Live (`main`) loads Google Tag Manager `GTM-TTHKNGL4` on every page before any cookie choice, with no Consent Mode defaults. It sets no `_ga` cookie, and GA4 shows "No data received in past 48 hours", so the container appears to have no GA4 tag published. The local branch loads `gtag.js` directly, and only after "Accept". Merging both would double-load Google.
7. **The local working copy has regressed (engineering P0).** At 13:18 UTC on 26 Nov, 79 files were overwritten outside git. That rolled back committed features: the website checkout email code, the shared Redis rate-limit store, the HQ online-users page, the unmatched-payments page, the presence router, and the Nov 21 hourly cap on public lookups. The cart now calls `storefront.auth.checkEmail` again and registers without `emailProof`, which the server rejects. A full backup of the current state is at `npanel-worktree-backup-2026-11-26/` in the user store.

## 3. Route inventory (live, 26 Nov 2026)

All routes return 200 on `www`. The sitemap lists 58 URLs; `/cart` and `/services/marketing` are deliberately left out. The "Issues found" column comes from automated checks on the HTML Google receives.

| Route | Purpose | In sitemap | Live title | Issues found |
|---|---|---|---|---|
| `/` | Homepage | Yes | Nisc Cloud \| Cloud Hosting, Websites & Digital Growth | Duplicate sections and CTAs (see 4.1) |
| `/services` | Service catalogue | Yes | Business Solutions: Brand, Web, Marketing and AI | uptime 99.9% |
| `/services/marketing` | Legacy hub | No | Nisc Cloud \| Cloud Hosting, Websites & Digital Growth | canonical points to homepage; thin (286 words); homepage title |
| `/services/brand-identity` | Professional service | Yes | Brand Identity & Logo Design \| Nisc Cloud | — |
| `/services/website-design` | Professional service | Yes | Website Design & Development \| Nisc Cloud | — |
| `/services/ecommerce` | Professional service | Yes | E-commerce Store Development \| Nisc Cloud | — |
| `/services/software` | Professional service | Yes | Custom software \| Nisc Cloud | H1 text reads "beforeanyone" to crawlers and screen readers (a `<br />` with no space, `software/page.tsx:14`) |
| `/services/seo-ai-search` | Service (could be a product) | Yes | SEO & AI Search Optimisation \| Nisc Cloud | "Loading current prices" in `SeoPlans.tsx` |
| `/services/paid-ads` | Managed service | Yes | Paid Advertising Management \| Nisc Cloud | service-led wording |
| `/services/social-media` | Managed service | Yes | Social Media Management \| Nisc Cloud | — |
| `/services/zepo-ai` | Software product | Yes | Zepo AI \| Nisc Cloud | description 85 chars |
| `/services/email-marketing` | Software product (Outreach) | Yes | Nisc Outreach: AI email marketing \| Nisc Cloud | Product sits under `/services/` |
| `/services/ai-website-builder` | Planned product | Yes | AI website builder (coming soon) \| Nisc Cloud | Indexed "coming soon" page |
| `/contact` | Company | Yes | Contact Nisc Cloud | — |
| `/pricing` | Pricing | Yes | Pricing: Hosting, Domains, Email and Services \| Nisc Cloud | No prices in crawler HTML; "dedicated account contact" claim |
| `/about` | Company | Yes | About Nisc Cloud | service-led wording |
| `/careers` | Company | Yes | Careers \| Nisc Cloud | — |
| `/compare` | Utility | Yes | Compare hosting and email \| Nisc Cloud | thin (325 words), effectively a link list |
| `/status` | Utility | Yes | Status \| Nisc Cloud | thin; says "does not publish a live status board" |
| `/platform` | Product (nPanel) | Yes | Platform: nPanel and Zepo AI \| Nisc Cloud | — |
| `/work` | Company | Yes | Our Work: Clients and What We Deliver \| Nisc Cloud | — |
| `/blog` | Content | Yes | Blog: Hosting, Web and Growth Guides \| Nisc Cloud | — |
| `/hosting` | Product catalogue | Yes | Cloud Hosting, Domains, Email and Servers \| Nisc Cloud | — |
| `/hosting/microsoft-365` | Reseller product | Yes | Microsoft 365 \| Nisc Cloud | quote-only |
| `/hosting/google-workspace` | Reseller product | Yes | Google Workspace \| Nisc Cloud | quote-only |
| `/hosting/transfer` | Migration service | Yes | Transfer Hosting \| Nisc Cloud | "Loading" text in crawler HTML |
| `/hosting/agency` | Product for agencies | Yes | Agency Hosting \| Nisc Cloud | heaviest service-led wording on the site (35 matches); quote-only |
| `/hosting/web-hosting` | Self-service product | Yes | Web Hosting \| Nisc Cloud | uptime 99.9% |
| `/hosting/wordpress` | Self-service product | Yes | Managed WordPress Hosting \| Nisc Cloud | — |
| `/hosting/vps` | Self-service product | Yes | VPS Servers \| Nisc Cloud | — |
| `/hosting/vds` | Self-service product | Yes | VDS Servers \| Nisc Cloud | catalogue says "Get a quote" although the storefront sells VDS |
| `/hosting/dedicated-servers` | Self-service product | Yes | Dedicated Servers \| Nisc Cloud | catalogue says "Get a quote" although the storefront sells dedicated servers |
| `/hosting/domains` | Self-service product | Yes | Domain Registration \| Nisc Cloud | — |
| `/hosting/hybrid-email` | Enterprise product | Yes | Enterprise Hybrid Email with Microsoft 365 or Workspace | quote-only |
| `/hosting/email` | Self-service product | Yes | Business Email Hosting · Nisc Mail \| Nisc Cloud | uptime 99.9% |
| `/hosting/ssl` | Self-service product | Yes | SSL Certificates \| Nisc Cloud | duplicate of `/security/ssl` |
| `/help` | Support | Yes | Help Centre \| Nisc Cloud | — |
| `/whois` | Free tool | Yes | WHOIS Domain Lookup \| Nisc Cloud | thin (287 words) |
| `/domain-transfer` | Self-service product | Yes | Domain Transfer \| Nisc Cloud | description 73 chars |
| `/security` | Category hub | Yes | Website and Email Security Services \| Nisc Cloud | — |
| `/security/email` | Product | Yes | Email Security: Spam and Phishing Protection \| Nisc Cloud | H1 in Title Case, unlike the rest of the site |
| `/security/ssl` | Self-service product | Yes | SSL Certificates: Get the HTTPS Padlock \| Nisc Cloud | duplicate of `/hosting/ssl`; Title Case H1 |
| `/security/malware-removal` | Professional service | Yes | Website Malware Removal \| Nisc Cloud | — |
| `/security/website-maintenance` | Managed service | Yes | Website Maintenance \| Nisc Cloud | description 76 chars |
| `/cart` | Checkout | No | Nisc Cloud \| Cloud Hosting, Websites & Digital Growth | served `index, follow` with homepage canonical (route meta says noindex) |
| `/terms` | Legal | Yes | Terms of Service \| Nisc Cloud | uptime 99.9% |
| `/privacy` | Legal | Yes | Privacy Policy \| Nisc Cloud | — |
| `/cookies` | Legal | Yes | Cookie Policy \| Nisc Cloud | does not yet list GTM or GA cookies (verify) |
| `/legal` | Legal hub | Yes | Legal Centre \| Nisc Cloud | — |
| `/sla` | Legal | Yes | Service Level Agreement (SLA) \| Nisc Cloud | 99.9% (consistent) |
| `/acceptable-use` | Legal | Yes | Acceptable Use Policy \| Nisc Cloud | — |
| `/dpa` | Legal | Yes | Data Processing Addendum \| Nisc Cloud | — |
| `/blog/why-every-kenyan-sme-needs-a-digital-identity` | Article | Yes | (66 chars) | title over 60 chars; agency-era topic |
| `/blog/what-is-aeo-geo-and-why-seo-alone-is-not-enough` | Article | Yes | (65 chars) | "in 2025" is dated |
| `/blog/mpesa-ecommerce-checklist-kenya` | Article | Yes | (62 chars) | — |
| `/blog/zeepo-ai-explained` | Article | Yes | Zepo AI Explained: Faster Replies and Follow-Ups | slug still uses the old "zeepo" spelling |
| `/blog/web-hosting-vs-vps-kenya` | Article | Yes | (72 chars) | quotes "KES 350/mo"; must match live price |
| `/blog/google-ads-vs-meta-ads-kenya-2025` | Article | Yes | (71 chars) | "KES 100 million ad spend" claim needs evidence; dated |
| `/blog/brand-consistency-social-media-kenya` | Article | Yes | (79 chars) | "23% more revenue" claim needs a source |
| `/blog/email-marketing-still-works-2025` | Article | Yes | (56 chars) | "42:1 ROI" claim needs a source; dated |
| `/careers/:slug` | Dynamic job pages | No | — | served by the SPA shell; not prerendered |

**Redirects that work:** `/services/seo` → `/services/seo-ai-search`, `/hosting/shared` → `/hosting/web-hosting`, `/services/zeepo-ai` → `/services/zepo-ai`, and trailing-slash variants, all 308.

**Variants that 404:** `/seo`, `/ssl`, `/ssl-certificates`, `/web-design`, `/feed`.

**Legacy URLs that return 403 (Vercel challenge):** every `*.php` path, `/wp-admin` and `/wp-login.php`.

## 4. Section-by-section findings (highest-traffic pages)

### 4.1 Homepage (`src/pages/Index.tsx`)

Section order: `Hero` → `NeedSelector` → `NpanelShowcase` → `BuildRunGrow` → `CloudProducts` (with `DomainSearch`) → `WhyNisc` → `Faq` → `HomeClosing`.

| Section | Finding | Proposal |
|---|---|---|
| Hero | Headline "Build. Run. Grow." with "One accountable technology partner to help you build with purpose." This positions Nisc Cloud as a partner or agency. The text animates in, so the first frame is low contrast. | Lead with the product: "Cloud, domains, email and AI for your business, managed in one panel." Primary CTA: search a domain or see plans. Secondary: explore nPanel. |
| NeedSelector | "Build My Brand / Run My Business Online / Grow My Customer Base / Automate My Business" repeats the Build/Run/Grow idea a second time. | Merge into a single product grid. |
| NpanelShowcase | Mock dashboard with "Welcome back, Amina / Savanna Bakery / 2 active / All paid". Reads as real data. | Label it "Illustration", or use real screenshots of nPanel on a demo tenant. |
| BuildRunGrow | Third use of Build/Run/Grow ("One partner for every stage…"). | Remove, or turn it into "Products / Optional managed services / Professional services". |
| CloudProducts | Six product cards. The same six products appear again in `HomeClosing` ("Ready to buy? Start online."). | Keep one list. Show "from KES …" starting prices in the HTML. |
| WhyNisc | "Expertise beyond infrastructure: brand, web, software and marketing specialists" is agency-led. | Rewrite as product proof: uptime SLA, KeNIC accreditation, CA licence, data centres, nPanel. |
| HomeClosing | "Two ways to get started" is good. The project form asks the visitor to "describe your requirements" on the homepage. | Keep self-service first. Move the project brief to `/contact` or to the professional-services pages. |
| CTAs | "Explore Cloud Products → /hosting" appears 3 times, plus "Explore cloud products → /hosting" once. "Explore Build Solutions → /services" appears twice. | One CTA per destination per section. |

### 4.2 Pricing (`src/pages/pricing/`)
- `PricingHero.tsx:38` says: "Prices are shown in KES. No hidden fees. Every plan includes setup help and a dedicated account contact." The dedicated account contact is a service promise that doesn't fit self-service products and probably can't be delivered at scale.
- The H1 "Clear plans for hosting & marketing" mixes products with agency services.
- Prices load on the client. `HostingPlansPricingSection.tsx:181` and `SeoPlans.tsx:255` render "Loading current prices" into the prerendered HTML.
- The FAQ covers social media management and website ownership. These are service questions on a product pricing page.
- In the screenshot, the support chat bubble (`FloatingActionButton.tsx`) covers the cookie banner's "Accept" button.

### 4.3 Hosting and product pages
- `cloud-catalog.ts` marks VDS and Dedicated Servers as `action: "quote"`. The storefront cart already supports `hivelocityProductId` with `productType: VPS | VDS | DEDICATED_SERVERS`, so these products are self-service but presented as quotation-only.
- `/hosting/web-hosting` has "Talk to sales" as its secondary CTA (`hosting/shared/page.tsx:151`). For self-service products the secondary CTA should be "Compare plans" or "Migrate for free".
- `/hosting/ssl` and `/security/ssl` are two separate pages for the same product (SSL route variants). Pick one and 301 the other.
- `/hosting/agency` is the most service-led page, with 35 phrases like "we handle", "our team" and "we manage". Agency Hosting should be sold as a reseller product: white-label, sub-accounts in nPanel, wholesale pricing.

### 4.4 Services
- SEO, Paid Ads and Social Media read as "our people do the work" services. Under the new model they are **professional or managed services**, and should be grouped and labelled that way. Mixing them with products in the main navigation is what makes the brand read as an agency.
- **Nisc Outreach** is described consistently in the live code as an in-house AI product. The conflict mentioned in the brief appears on third-party listings, not in the code: goafricaonline lists Nisc Cloud as a "Communication Agency" offering "SEO, PPC, Media buying and creative marketing". Outreach also sits under `/services/email-marketing` while Zepo AI and the AI builder are products. Move all three to a products path (section 8).

### 4.5 Uptime and company details
- **Uptime:** the live code says 99.9% everywhere (SLA, terms, pricing, hosting pages, home FAQ). No 99.99% figure was found in the code; it appears only in internal design notes under `design/`. The old PHP pages, still in Google's index, also say 99.9%. Treat this as **resolved in code**. The remaining risk is old search snippets, which the legacy-URL fix covers.
- **Phone:** `+254 748 777 666` is the only number on the live site, consistent across all 60 pages. There is one placeholder, `0712345678`, in a form example; confirm it is only shown as placeholder text.
- **Address:** the JSON-LD in `index.html` gives "Applewood, Office 805, Ngong Road, Nairobi". The goafricaonline listing gives "Vannna house – Kilimani Kajiado Ongata Rongai". Confirm the correct address and update third-party listings and the Google Business Profile.
- **About:** the live page says "Since 2019". The old PHP About page claimed "a couple decades" and "one of the largest web hosting providers in Kenya". It is gone from the site but still indexed, which the legacy-URL fix covers.

## 5. Visual asset inventory (partial)

| Asset | Where | Finding | Recommendation |
|---|---|---|---|
| CA licensed / KeNIC accredited badges | Hero | Strong trust signals for a product company | Keep; link each to verification |
| Client logo strip (17 logos) | Below hero | Agency-style social proof | Keep, but follow it with product proof (domains under management, uptime) |
| nPanel mock dashboard | `NpanelShowcase` | Placeholder customer data | Real UI screenshots from a demo tenant, labelled |
| Showcase stage illustrations (`showcase-stages.tsx`, about 3,100 lines) | Home and services | "Lead pushed to HubSpot" and similar mock events suggest integrations that may not exist | Check each claimed integration; remove unsupported ones |
| Work portfolio images (`public/work/*.png`, several over 1 MB) | `/work` | Large PNGs (2.3 MB `ashut-eng.png` and `ashut-website.png` are identical copies) | Convert to WebP/AVIF; remove the duplicate |
| Chat bubble | Every page | Covers the cookie banner's Accept button | Raise the banner above the bubble, or hide the bubble until consent |

The full screenshot set for all 60 routes is still outstanding (section 1).

## 6. Current versus proposed copy and CTAs (priority items)

| Location | Current | Proposed | Current CTA → destination | Proposed CTA → destination |
|---|---|---|---|---|
| Home hero | "One accountable technology partner to help you build with purpose." | "Domains, hosting, email and AI for your business, run from one panel." | Explore Cloud Products → `/hosting`; Explore Business Solutions → `/services` | Find your domain → inline search; See plans → `/pricing` |
| Home title | "Nisc Cloud \| Cloud Hosting, Websites & Digital Growth" | "Nisc Cloud \| Domains, Hosting, Business Email and AI in Kenya" | — | — |
| Home description | "…websites, software, digital marketing and nPanel for businesses, agencies and developers." | "Register domains, host websites and run business email from nPanel, with Zepo AI built in. KeNIC-accredited, CA-licensed, prices in KES." | — | — |
| Pricing hero | "Clear plans for hosting & marketing" / "dedicated account contact" | "Plans and prices for every Nisc Cloud product" / "Prices in KES. Renewal prices shown before you buy." | — | — |
| Web hosting secondary CTA | Talk to sales → `/contact?serviceName=Web Hosting` | Free migration → `/hosting/transfer` | | |
| VDS and Dedicated cards | Get a quote | See plans and prices → product page with live configurator | | |
| Services hub title | "Business Solutions: Brand, Web, Marketing and AI" | "Professional services: brand, web, software and growth" | | |
| `/services/marketing` | Homepage title and canonical | 301 → `/services` | | |

Each page will need its own copy table once the product classification (section 7) is approved.

## 7. Product readiness matrix

Classes from the brief: **S** self-service, **S+M** self-service with optional managed administration, **P** professional service delivered by people, **E** enterprise.

| Product | Class | Website journey | Backend evidence | Readiness |
|---|---|---|---|---|
| Domain registration (.co.ke, .ke, gTLDs) | S | Search → cart → checkout | `openprovider`, `kenic`, `domains`, `tld-settings`; server-side retail pricing | **Operational** |
| Domain transfer | S | `/domain-transfer` → cart | `domain-transfer` router; EPP ownership check; staff-only initiate | **Operational** (60-day rule enforced) |
| Web hosting | S+M | Plans → cart → checkout | `plesk`, `hosting-plans`, `storefront` | **Operational** |
| WordPress hosting | S+M | Plans → cart | `wordpress-subscriptions` | **Operational** |
| Business email (Nisc Mail) | S | Plans → cart | `plesk`, `mail-mcp` | **Operational** |
| VPS | S | Plans → cart | `hivelocity`, `hivelocity-pricing-settings` | **Operational** |
| VDS / Dedicated | S | Shown as "Get a quote" | Storefront supports `VDS` and `DEDICATED_SERVERS` | **Operational, but presented as quote-only** |
| SSL certificates | S | Plans → cart | Sectigo via storefront | **Operational** (two duplicate pages) |
| Renewals with M-Pesa | S | nPanel renewal dialog | The dialog calls an M-Pesa procedure that does not exist | **Broken: renewal payment not wired** |
| Microsoft 365 / Google Workspace | S+M | Quote form | No provisioning router found | **Manually fulfilled** |
| Enterprise hybrid email | E | Quote form | Built on Nisc Mail plus a reseller licence | **Manually fulfilled** |
| Agency hosting | S+M | Quote form | Teams, sub-clients and `agency-rbac` exist in nPanel | **Partially implemented** (no self-service sign-up) |
| Hosting migration | P | Quote form | Human delivery | **Manually fulfilled** (correctly) |
| Zepo AI | S | Credits / plans | `zeepo-ai`, `zeepo-agent`, `zeepo-canvas`, `zeepo-ai-support` | **Operational, credit purchase on the website pending** |
| Nisc Outreach | S | `/services/email-marketing` | `email-marketing`, `nisc-email-marketing`, `email-builder` | **Operational or beta** (confirm brand-kit fetch from a domain) |
| AI website builder | S | "Coming soon" page | No builder router found | **Planned** |
| Email MCP | S | `/platform` | `mail-mcp.ts` | **Beta** (confirm availability to customers) |
| Brand identity, websites, ecommerce, custom software | P | Brief / proposal | `creative-briefs`, `web-design-quotes`, `quotations` | **Professional service** |
| SEO & AI search | P (or S for the reporting tool) | Plans with "Loading current prices" | `seo-suite`, `seo-reports`, `pagespeed-insights` | **Managed service**; the reporting suite could become a self-service product |
| Paid ads, social media | P | Brief | `customer-oauth/campaigns`, `social-media-marketing` | **Managed service** |
| Malware removal, website maintenance | P / S+M | Plans or brief | No dedicated router | **Manually fulfilled** |
| Status page | — | `/status` says there is no status board | None | **Missing**. A product company needs one |

## 8. SEO and URL migration risks

| Risk | Detail | Mitigation |
|---|---|---|
| Canonical/redirect contradiction (P0) | Canonicals say non-www; Vercel redirects non-www to www | **Decision D1:** make `nisccloud.com` primary in Vercel (www → non-www 308). This matches every canonical, the sitemap, JSON-LD and `llms.txt`, and needs no code change. Alternative: switch `SITE_ORIGIN` and about 180 hard-coded URLs to www. |
| Legacy PHP and WHMCS URLs (P0) | About 100 of the 137 indexed URLs are legacy PHP or WHMCS pages, and more appear under "not indexed"; all return a 403 challenge | **D2:** exempt legacy paths from the Vercel firewall challenge. Add 301s for valuable pages (`web-hosting.php` → `/hosting/web-hosting`, `dedicated-hosting-servers.php` → `/hosting/dedicated-servers`, `vps-hosting-servers.php` → `/hosting/vps`, `about-us.php` → `/about`, `domain-registration.php` and `domainchecker.php` → `/hosting/domains`, `domain-transfer.php` → `/domain-transfer`, `ssl.php` → SSL page, `legal.php` → `/legal`, `blog.php` → `/blog`, `ppc-marketing.php` → `/services/paid-ads`, `mobile-app-development.php` → `/services/software`, `website-security.php` → `/security`, `migrate-website.php` → `/hosting/transfer`, `faq.php` → `/help`, `affiliate-program.php` and `news-room.php` → 410). Return 410 Gone for the WHMCS client-area patterns (`cart.php`, `store/*`, `knowledgebase*`, `announcements*`, `login`, `register.php`, `password/reset`, `submitticket.php`, `download`, `index.php/*`, any `?language=`). Customer logins should go to `npanel.nisccloud.com`. |
| Staging and client subdomains | `staging.nisccloud.com` is a full indexable copy; client WordPress sites are indexed under the brand | **D5:** put `X-Robots-Tag: noindex` and password protection on `staging.*`. Move client sites to client domains, or noindex them. Use Search Console "Removals" for the staging copy. |
| `/cart` and `/services/marketing` | SPA shell served with `index, follow` and homepage canonical | Serve `/cart` with a `noindex` meta tag in the shell; 301 `/services/marketing` → `/services` |
| Changing product paths | Moving Outreach, Zepo and the AI builder from `/services/*` to `/products/*` | One 301 per path, sitemap update, internal links updated in the same release |
| `/blog/zeepo-ai-explained` | Old spelling in the slug | 301 to `/blog/zepo-ai-explained`; keep the redirect permanently |
| Crawler-invisible prices | AI answer engines and Google Shopping can't read prices | Prerender "from" prices at build time from the pricing API, with a safe fallback |
| Pending content moves | Removing service pages loses their long-tail traffic | Keep professional-service pages, regroup them under "Professional services" |

## 9. Priorities

| Priority | Items |
|---|---|
| **P0** | Fix the canonical host (D1). Redirect or 410 legacy URLs and exempt them from the firewall challenge (D2). Noindex staging and client subdomains (D5). Repair the local working-copy regression before any commit (D4). One analytics setup with Consent Mode (D3). |
| **P1** | Prerender prices on `/pricing` and the product pages. Serve `/cart` as noindex. 301 `/services/marketing`. Merge the SSL duplicates. Make VDS and Dedicated self-service in the catalogue. Wire M-Pesa renewal payment. |
| **P2** | Product-led homepage rewrite (one Build/Run/Grow, one product list, product-first hero). Pricing hero copy. Label the dashboard illustration. Fix the chat bubble overlapping the cookie banner. |
| **P3** | Navigation regrouped into Products / Managed services / Professional services / Enterprise. Move Outreach, Zepo and the AI builder to a products path with 301s. Rewrite `/hosting/agency` as a reseller product. |
| **P4** | A real status page. Product proof (domains under management, uptime history). Replace blog claims that have no source (42:1 ROI, 23% revenue, KES 100M spend) or cite them. |
| **P5** | Image optimisation and the duplicate `ashut` PNG. Title and description length fixes on blog posts. Consistent sentence-case H1s. |
| **P6** | Third-party listings (goafricaonline and others): category "Cloud hosting provider", the correct address, and removal of "Communication Agency". Google Business Profile category. |

## 10. Affected source files

| Area | Files |
|---|---|
| Canonical / origin | `src/lib/seo.ts` (`SITE_ORIGIN`), `index.html` (canonical, JSON-LD), `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`, `src/lib/route-meta.ts`, legal pages with absolute URLs |
| Redirects / status codes | `src/lib/public-routes.ts` (`PERMANENT_REDIRECTS`), `scripts/vercel-routes.ts` → `vercel.json`, `server.ts`; Vercel firewall rule (dashboard) |
| Analytics / consent | `index.html` (GTM bootstrap on `main`), `src/lib/security-headers.ts`, `src/lib/google-analytics.ts` (branch), `src/components/shadcn-space/blocks/cookie-consent-01/index.tsx`, `src/pages/legal/cookies/page.tsx` |
| Pricing in HTML | `scripts/prerender.ts`, `src/pages/hosting/_components/HostingPlansPricingSection.tsx`, `src/pages/services/seo-ai-search/_components/SeoPlans.tsx`, `src/pages/pricing/_components/PricingHero.tsx`, `PricingPlans.tsx` |
| Homepage | `src/pages/Index.tsx`, `_components/Hero.tsx`, `NeedSelector.tsx`, `NpanelShowcase.tsx`, `BuildRunGrow.tsx`, `CloudProducts.tsx`, `WhyNisc.tsx`, `HomeClosing.tsx`, `home-faqs.ts` |
| Catalogue / CTAs | `src/pages/hosting/_components/cloud-catalog.ts`, `src/pages/hosting/shared/page.tsx`, `src/pages/_components/ServicePageShell.tsx` |
| Chat bubble overlap | `src/components/FloatingActionButton.tsx`, the cookie consent block |
| Renewal payment | `apps/web/src/components/subscription-renewal-dialog.tsx`, `packages/api/src/routers/payment-gateway/mpesa/*` |

## 11. Recommended implementation steps

1. **D4, the working copy.** Decide whether to restore the 50 rolled-back files and the 6 deleted files from `HEAD`. The backup patch lets this be undone. Re-run the API and web typechecks.
2. **D1, the canonical host.** Flip the Vercel primary domain to `nisccloud.com`. Verify with `curl -I https://www.nisccloud.com/` that it returns 308 to the non-www address.
3. **D2, legacy URLs.** Add the 301 map to `PERMANENT_REDIRECTS` and 410 rules for the WHMCS patterns. Exempt `*.php` and the WHMCS paths from the firewall challenge so Googlebot receives the 301 or 410.
4. **D5, subdomains.** Noindex and protect `staging.*`; request removal in Search Console.
5. **Resubmit the sitemap** in the Domain property once steps 2 and 3 are live, then request indexing for `/`, `/pricing`, `/hosting` and the top product pages.
6. **D3, analytics.** Keep one loader (GTM or `gtag.js`), add Consent Mode v2 defaults before it loads, publish a GA4 Configuration tag `G-R0Z4J1L6WS` in the GTM container, and update the cookie policy.
7. **P1 fixes:** prices in the prerendered HTML, `/cart` noindex, `/services/marketing` 301, SSL merge, VDS and Dedicated self-service, M-Pesa renewal.
8. **P2–P3 content and IA,** after the product classification in section 7 is approved.
9. **Visual regression baseline:** a Playwright script that captures all routes at 1440 and 390 widths in light and dark mode, stored per release.

## 12. Acceptance criteria and regression tests

| Area | Acceptance criteria | Test |
|---|---|---|
| Canonical host | Every page returns 200 on the canonical host; the other host returns a single 308; `<link rel="canonical">` equals the final URL | Script over the sitemap: `curl -sI` both hosts, compare `location` and the canonical tag |
| Sitemap | Lists exactly `PUBLIC_ROUTES` minus noindex and redirect routes; every URL returns 200 without redirect | Build-time check (same pattern as the existing `vercel.json` drift check) |
| Legacy URLs | Mapped URLs return 301 to a 200 page; WHMCS patterns return 410; none returns 403 to Googlebot | Search Console URL Inspection on 10 samples; scripted `curl` with a normal UA |
| Staging | `staging.nisccloud.com` sends `X-Robots-Tag: noindex` or requires auth | `curl -sI` |
| Pricing in HTML | `/pricing` and each product page contain at least one `KES` price in the raw HTML; no "Loading current prices" in prerendered output | Prerender test that greps `dist/**/index.html` |
| `/cart` | Raw HTML has `noindex` | Same prerender test |
| Analytics | Before consent: no `_ga` cookie, and Consent Mode `default` is `denied`. After Accept: a `page_view` hit to `G-R0Z4J1L6WS`. After Reject: no `_ga` cookie | Browser test with cookies cleared |
| CSP | No CSP violations on six key pages with the tag loaded | Browser console check |
| Checkout (regression) | The email-code step appears before account creation; registration without `emailProof` is rejected | Existing API tests plus a manual check on a preview deployment |
| Renewal | The M-Pesa renewal dialog calls an existing procedure and records payment | Sandbox STK push on a staging tenant |
| Visual | No overlap between the cookie banner and the chat bubble at 390 px; no layout shift above 0.1 on home and pricing | Playwright screenshot diff and Lighthouse CLS |

## 13. Decisions needed

- **D1** Canonical host: non-www (recommended, no code change) or www (about 180 URL edits).
- **D2** Legacy URL policy: 301 map plus 410 for WHMCS (recommended), or 410 for everything.
- **D3** Analytics: one loader with Consent Mode v2 defaulting to denied (recommended), GTM or direct `gtag.js`.
- **D4** Working copy: restore the rolled-back files from `HEAD` (recommended), or review file by file.
- **D5** Staging and client subdomains: noindex plus password (recommended).
- **D6** Product classification in section 7: confirm or correct, before any copy is rewritten.
