# Release verification checklist: product-led site, Phase A and B

Branch `npanel-ai-updates`. **Not approved for release.** Someone with production access ticks each box on a Vercel preview deployment before anything is promoted. None of these steps were run against production while preparing this list.

## 1. Merge with `main`

- [ ] Merge `origin/main` into the branch. Expected conflicts: `index.html`, `src/lib/security-headers.ts` and `vercel.json`, where `main` adds Google Tag Manager (`GTM-TTHKNGL4`, commit `9b1fb93f`).
- [ ] Resolve all three in favour of the branch: gtag.js with Consent Mode only, no `gtm.js`, no GTM CSP entries.
- [ ] Keep `main`'s `/work` project and image updates, `work-projects.ts`, the `/work` route metadata and the `llms.txt` "Our Work" line.
- [ ] Keep `main`'s `--strictPort` in `package.json` and `vite.config.ts`.
- [ ] Run `bun scripts/vercel-routes.ts --check`, `bun test src/lib` and `bun run build`. Confirm `src/lib/analytics-loader.test.ts` still passes, because it fails if GTM returns.

## 2. Build and prerender

- [ ] `bun run build` prints `catalogue 6/6 price lists loaded` and `57/57 routes rendered`.
- [ ] If the catalogue line shows fewer than 6, the build still succeeds and those pages load prices in the browser. Decide whether that is acceptable for this release.
- [ ] `dist/hosting/web-hosting/index.html`, `hosting/wordpress`, `hosting/email`, `services/seo-ai-search` and `services/email-marketing` contain plan names, "Ksh" prices and "excl. 16% VAT".
- [ ] Prices in the static HTML match nPanel admin on the build day. Rebuild after any catalogue price change.

## 3. SEO

- [ ] `curl -I https://<preview>/security/ssl` returns 308 to `/hosting/ssl`.
- [ ] `curl -I https://<preview>/cart` carries `X-Robots-Tag: noindex, nofollow`.
- [ ] Every prerendered page has its own `<title>`, description, canonical and `route-jsonld`. Spot-check `/`, `/hosting/vps`, `/hosting/ssl`, `/services/zepo-ai` and `/hosting/hybrid-email`.
- [ ] `public/sitemap.xml` no longer lists `/security/ssl`. **Do not resubmit the sitemap** as part of this release.
- [ ] Staging still sends `X-Robots-Tag: noindex` on `staging.nisccloud.com`.

## 4. Analytics and consent

- [ ] First visit with no stored choice: the network shows `gtag/js?id=G-R0Z4J1L6WS`, and the consent default is `denied` (Tag Assistant or `dataLayer` in the console). No `_ga` cookie is set.
- [ ] Accept: a `consent update` to `granted` is sent and the `_ga` cookie appears.
- [ ] Decline: no analytics cookie, and page views are still sent cookieless.
- [ ] Route changes send one `page_view` each.
- [ ] GA4 DebugView receives `hero_get_started_click`, `goal_action_click`, `add_to_cart`, `checkout_start`, `checkout_success`, `contact_form_submit_success` and `hybrid_estimate_quote_click`.
- [ ] In GA4 admin, the key events (conversions) point at `checkout_success` and `contact_form_submit_success`, the names this site sends. There is no GA4 `purchase` or `generate_lead` event.
- [ ] Google Ads conversion import, if used, maps to the same events. No Ads conversion ID is set in this codebase.

## 5. Checkout, payment and M-Pesa (test mode or staff test account only)

- [ ] **Blocker:** `products.getSeoPlansForPricing` returns only the retired SEO plans (`starter`, `growth`, `pro`). The site sells `nisc-seo-reports-plan-essentials` and `-search-growth`. Publish those two plans in nPanel admin, then confirm `/services/seo-ai-search` shows prices.

- [ ] Web Hosting, WordPress, Nisc Mail, SSL (`/hosting/ssl`), Domains, VPS, VDS, Bare Metal, SEO and Nisc Outreach each reach `/cart` with the right product, term and price from `storefront.cart.quote`.
- [ ] SSL (`ssl_certificate`): confirm the cart accepts the hardcoded `SSL_PLANS` ids and that staff are notified to issue the certificate. No issuance code exists in nPanel.
- [ ] VDS and Bare Metal catalogue cards now say "View plans" and lead to the plan pages, not a quote form.
- [ ] M-Pesa STK push in the sandbox: payment succeeds, polling (`mpesa-payment-polling.ts`) resolves, and the order shows as paid.
- [ ] M-Pesa failure and timeout paths show the retry message and send `checkout_failure`.
- [ ] Card (Paystack) in test mode, KES and, if enabled, USD.
- [ ] Renewal: an M-Pesa renewal invoice for an existing test service can be paid. This was flagged in the P0 audit as not wired, so confirm before release.

## 6. Activation and provisioning (staging or a staff test account)

- [ ] Paid test orders provision: Plesk hosting, mailbox, domain registration (test TLD or registrar sandbox), Hivelocity VPS, VDS and Bare Metal (cancel straight away), SEO plan and Outreach plan entitlement.
- [ ] Zepo welcome credits are granted on the first active service.
- [ ] Each provisioned service appears in nPanel under the right organisation.

## 7. CRM and lead forms

- [ ] Contact, proposal and enterprise forms create one lead each in the CRM, with the service name and plan pre-filled from the URL.
- [ ] "Get an annual quotation" on `/hosting/hybrid-email` arrives as "Enterprise Hybrid Email".
- [ ] No duplicate leads, and no personal data in analytics event parameters.

## 8. Visual

- [ ] Homepage on desktop and mobile, light and dark: hero copy, goal cards with "View plans", then nPanel as the third section.
- [ ] `/hosting/vps`, `/hosting/vds` and `/hosting/dedicated-servers` show the shared Compute comparison.
- [ ] `/hosting/hybrid-email#estimate` loads Nisc Mail prices and today's rate, and the figures update when inputs change.

## Sign-off

| Area | Checked by | Date | Result |
|---|---|---|---|
| Merge and build | | | |
| SEO | | | |
| Analytics | | | |
| Checkout and M-Pesa | | | |
| Provisioning | | | |
| CRM | | | |
| Visual | | | |

Release approval: **not given**.
