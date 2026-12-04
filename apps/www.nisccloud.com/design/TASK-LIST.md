# Nisc Cloud — master task list

Last updated: 4 December 2026
Branch: `npanel-ai-updates`. The security, pricing, Paystack, type-check, KeNIC reply, AI chat image, sign-in page and two-step enforcement changes are still uncommitted. Nothing here is deployed.

Rows marked “re-checked 2 Dec 2026” were read in the current source. Every other row is still the 10 November note until it is checked again.

This is the one place for everything still to do on the Nisc Cloud website, nPanel and checkout: urgent items, things waiting on the owner, developer backlog, recommendations, and what is already built. Other design documents hold the detail; this list says what to do next and who does it.

## How to use this list

- **Priority:** `P0` blocks launch or taking payments · `P1` before or just after launch · `P2` improvement.
- **Who:** `Owner` (Nisc Cloud management) · `Dev` (website or nPanel developer) · `Backend` (nPanel API/database) · `Accountant` · `Legal`.
- **Status:** `Not started` · `Partial` · `Done — not deployed` · `Blocked` (waiting on someone else).
- When you finish an item, change its status and add the date. Don't delete rows; move finished items to section 6.
- IDs are stable, so you can refer to them in commits and chats, e.g. "fixes PAY-03".

---

## 1. Urgent — do these first

In this order. This November list was not re-checked item by item on 2 Dec 2026. Section 3.3 has the security rows that were.

| # | ID | Task | Who | Why it's urgent |
| --- | --- | --- | --- | --- |
| 1 | OPS-01 | Push branch `npanel-ai-updates` to GitHub using credentials that can write to `githubnisccloud/nPanel` | Owner/Dev | Recent commits exist only on this computer (`git status -sb` shows how many) |
| 2 | PAY-01 | Price domain transfers on the server; ignore the price the browser sends | Backend | Done in code 2 Dec 2026, not sandbox-tested. `resolveMainLineQuote` prices `domain_transfer` with `resolveDomainTransferUpsellPriceKes` (registry or reseller fee, then margin, in KES) and ignores `customerPriceAmount` |
| 3 | PAY-02 | Set VDS and Dedicated server margins in nPanel admin | Owner | Both currently sell at cost |
| 4 | OPS-02 | Run migrations `0072`, `0073`, `0074` on the production database | Backend | Must happen before the server deploy, or user/order queries can fail |
| 5 | OPS-03 | Deploy the server, then confirm `storefront.location.detect` and `storefront.location.displayFx` return 200 | Backend | Live API returns 404 for both today, so every visitor sees KES |
| 6 | SEC-B1…B4 | Start the backend security P0s in section 3.3 | Backend | Cross-tenant access and payment-callback risks found in the nPanel review |
| 7 | PAY-05 | One sandbox payment per method (M-Pesa, Paystack in KES, Paystack in USD), plus failed, cancelled, duplicate and closed-tab cases | Backend | Payment and order creation have never been tested end to end. Jenga is not a new card payment |
| 8 | CLM-01 | Fix the remaining public claims in section 3.6 | Dev | "24/7" support, "SLA", "within 24 hours" and unproven figures are still live |

---

## 2. Waiting on the owner

### 2.1 Business and account setup

| ID | Task | Who | Status | Notes |
| --- | --- | --- | --- | --- |
| BIZ-01 | Create the Nisc Cloud Paystack business account and finish KYB (directors, bank, tax) | Owner | Not started | Use the company's legal details |
| BIZ-02 | Ask Paystack to confirm USD collection and USD settlement for a Kenyan merchant | Owner | Not started | Decides whether the dollar card can be offered. The shilling card is also Paystack and stays hidden until `PAYSTACK_KES_ENABLED=true` |
| BIZ-03 | Get Paystack sandbox keys and give them to the backend developer securely | Owner | Blocked by BIZ-01 | Never paste keys into chat or source code |
| BIZ-04 | Accountant approval for foreign zero-rating and foreign-currency eTIMS | Accountant | Not started | Both are disabled; every sale uses 16% VAT for now |
| BIZ-05 | Arrange an independent review of the payment changes | Owner | Not started | Before taking real foreign payments |
| BIZ-06 | Provide test access: M-Pesa Daraja and Paystack sandboxes, KeNIC OT&E credentials, registrar sandbox, a resettable test customer | Owner/Backend | Not started | Needed for PAY-05. A new card payment does not use Jenga |
| BIZ-07 | Edit the Web Hosting and WordPress product descriptions in nPanel admin | Owner | Partial | The Web Hosting and WordPress pages now show approved intros instead, but `/pricing` may still show the nPanel text ("24/7 local support", "Lightning-fast", "enterprise security", "in minutes") |
| BIZ-10 | Add "Daily backups" and "DDoS protection" to the WordPress **Launch** plan in the nPanel catalogue | Owner | Not started | Owner confirmed (11 Nov 2026) every WordPress plan has them; the catalogue lists them on Business and Performance only, so Launch's plan card omits them |
| BIZ-13 | Replace the `/security` hero image: "website security.png" shows an "A+ Security Score" that no plan measures | Owner | Not started | Code-side fake stats on the security dashboard were removed 11 Nov 2026; the score is baked into the image |
| BIZ-14 | Confirm the dedicated-server checkout add-ons we resell: supplier "Linux/cPanel/Windows Managed Services", LiteSpeed licences, daily backups and Wasabi object storage appear as paid options | Owner | Not started | Pages say servers are unmanaged by default; the add-ons are optional and were already visible in the old checkout |
| BIZ-12 | Review VPS pricing: two supplier sizes cost more than larger sizes (2 cores/4 GB/80 GB at Ksh 3,411 vs 4 cores/8 GB/80 GB at Ksh 2,437; 8 cores/16 GB/320 GB at Ksh 11,694 vs 12 cores/24 GB/240 GB at Ksh 10,557) | Owner | Not started | Owner decision (11 Nov 2026): keep both sizes visible and reprice them in nPanel. The public page reads prices live, so no website change is needed afterwards |
| BIZ-11 | Remove "Premium webmail" from the Business Email plans in the nPanel catalogue, and drop "webmail" from the email product description | Owner | Not started | Owner decision (11 Nov 2026): webmail is not mentioned publicly. The website hides the row (`isHiddenPublicFeature`) and overrides the description until the catalogue is updated |
| BIZ-08 | Legal review of a fair-use clause for "Unlimited*" resources | Legal | Not started | Draft wording is in `pre-launch-remediation-log.md` |
| BIZ-09 | Set up a maintained public status page, if wanted | Owner | Not started | No status link is shown until one exists |

### 2.2 Claims to confirm or provide evidence for

The website currently uses cautious wording for each of these. Confirm, correct, or tell us to remove. Details in `trust-claims-inventory.md` and section F of `ux-content-proposal-2026-11-09.md`.

| ID | Claim | What we need from you |
| --- | --- | --- |
| EVD-01 | Licensed by the Communications Authority of Kenya; KeNIC-accredited registrar | Licence category and number, current KeNIC listing, permission to use both logos |
| EVD-02 | ODPC registration 160-3417-5D07 | Copy of the certificate; confirm it's current |
| EVD-03 | Microsoft 365 and Google Workspace partner status | Partner programme, tier and ID. Partner wording was removed until this arrives |
| EVD-04 | 17 client logos on the homepage and Our Work (possible duplicate Ashut/APL) | Written permission per logo; confirm duplicates |
| EVD-05 | Support and sales hours | Hours per channel (ticket, email, chat, phone, WhatsApp), staffed or automated, response targets |
| EVD-06 | Cancellation and refunds | One policy per product: "cancel anytime" or 30 days' notice, minimum terms, which products are refundable |
| EVD-07 | Dedicated account manager | Which plans include one |
| EVD-08 | Backups | Schedule, retention, storage location and restore cost per plan |
| EVD-09 | Security inclusions (WAF, DDoS, CDN, auto-scaling, malware scans) | **Web Hosting confirmed by owner (11 Nov 2026):** CDN, DDoS protection, malware and antivirus scanning, daily backups on every plan. Still needed: the same for WordPress, VPS, VDS and dedicated; WAF and auto-scaling; scan frequency |
| EVD-10 | Hosting specs (LiteSpeed, NVMe, VPS guaranteed CPU/RAM) | **Web Hosting confirmed by owner (11 Nov 2026):** email hosting bundled with every plan (also sold separately); supports WordPress, custom websites, PHP, Laravel, Joomla, Node.js; SSH and command-line access. Still needed: LiteSpeed, VPS guaranteed CPU/RAM |
| EVD-11 | SSL (Sectigo issuer, free installation) | Confirm issuer and reseller relationship |
| EVD-12 | Migration | What "free migration" covers: number of sites, mailboxes, size limits |
| EVD-13 | Delivery times (brand ~7 days, email setup ~30 min, website 10/14/21 days) | Confirm or let us remove the numbers |
| EVD-14 | Zepo AI capabilities (channels, languages, integrations, setup time, "no setup fee on 3-month commitment") | Which features are live today and for which plans |
| EVD-15 | SEO "results in 60–90 days" and "extra work if no progress by month 3"; ads "leads in 24–48 hours" | Evidence, or approve removal |
| EVD-16 | Figures: "thousands of customers", "500+ businesses", "300+ campaigns", "KES 50 million ad spend", blog ROI and WhatsApp statistics | Records and permission to publish, or approve removal |
| EVD-17 | Company history on About (2018/2020/2022/2024 timeline, founding year) | Confirm dates |
| EVD-18 | "200+ domain extensions" | Live TLD count |
| EVD-19 | Security plans "up to 5× faster" | Benchmark, or approve removal |
| EVD-20 | M-Pesa logo use; which payment methods are live | Confirm under the payment agreements |

### 2.3 Decisions and approvals

| ID | Decision | Options |
| --- | --- | --- |
| DEC-01 | nPanel KES/USD account setting | Keep it (customers choose how nPanel shows prices) or remove it (nPanel follows location like the website) |
| DEC-02 | Homepage: merge the goal selector with the Build/Run/Grow section | Approve or keep both (`frontend-design-audit-2026-11-10.md`) |
| DEC-03 | Give Businesses, Agencies and Developers different page layouts, not just different copy | Approve or keep current |
| DEC-04 | Replace the About page "team behind your account" section | Founder story, real team photos, or keep |
| DEC-05 | Merge `/security/ssl` into `/hosting/ssl` | Approve after a Search Console check, or keep both |
| DEC-06 | Remove the temporary `?hero=` colour previews from `Hero.tsx` and `index.css` | Confirm the current hero is final |
| DEC-07 | Add `includeSubDomains` and `preload` to HSTS | Only if every `*.nisccloud.com` host is HTTPS-only |
| DEC-08 | Real HTTP 404s: stay on Vercel (404 page with `noindex`, status 200) or host on the Bun server | Platform choice |
| DEC-09 | Use real nPanel screenshots on the website | Approve which screens, with customer data redacted |

---

## 3. Developer backlog

### 3.1 Release and deployment

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| OPS-01 | Push `npanel-ai-updates` to GitHub | P0 | Owner/Dev | Blocked (SSH key) |
| OPS-02 | Run migrations 0072–0074 on production before deploying the server | P0 | Backend | Not started |
| OPS-03 | Deploy the server; check the location and FX endpoints | P0 | Backend | Not started |
| OPS-04 | Set a paid `EXCHANGERATE_API_KEY` on the server | P1 | Backend | Not started — the free endpoint is used without it |
| OPS-05 | Preview deploy of the website; check status codes (200/301/404), proxy timeouts for slow registry calls, robots/noindex on preview | P1 | Dev | Not started |
| OPS-06 | Write a rollback plan for the server deploy and migrations | P1 | Backend | Not started |
| OPS-07 | Don't commit `bun.lock` from a sparse checkout; exclude `.agents/` and `skills-lock.json` | P1 | Dev | Ongoing rule |
| OPS-08 | After deploy, check the 301s (`/hosting/shared` → `/hosting/web-hosting`, `/blog/shared-vs-vps-hosting-kenya` → `/blog/web-hosting-vs-vps-kenya`, `/services/zeepo-ai` → `/services/zepo-ai`) and resubmit `sitemap.xml` in Google Search Console | P1 | Dev/Owner | Not started — redirects come from `PERMANENT_REDIRECTS` in `src/lib/public-routes.ts` |
| OPS-09 | Order, payment, resend and sign-up emails failed on the live server with "Expected CommonJS module to have a function wrapper" | P0 | Backend | Fixed in working tree — 4 Dec 2026. Cause: the lockfile moved React's page renderer to 19.3.1 on 9 Nov, and its production build cannot load on Bun 1.3.4, the version the live image runs. Bun 1.3.4, 1.3.5 and 1.3.13 all failed the same way; 1.4.4 did not. `react` and `react-dom` are now pinned to 19.2.7, the version used before 9 Nov. The three order emails render under Bun 1.3.4 and 1.4.4 in production mode. API, server and panel type-check with 0 errors. No email was sent. Not committed or deployed |
| OPS-10 | Email Builder showed only a red "Failed" badge and left no way to try again | P1 | Backend | Fixed in working tree — 4 Dec 2026. The page now shows why a build stopped, in plain words, and the brief form returns pre-filled after a failed first build. A queue error no longer leaves the design stuck as generating. The real cause on the live server is not known yet: it needs the stored job error or the Cloud Run log. Seven unit tests pass; the page was not opened in a browser. Not committed or deployed |
| OPS-11 | Order emails: tell the customer when payment arrived but the order is still being finished; send staff alerts to a shared mailbox; record failed sends on the order; retry automatically after a registrar top-up | P1 | Backend | Fixed in working tree — 4 Dec 2026. The payment receipt says the order is being provisioned and will be ready shortly. No second "order received" email, and no extra email when the first provision pass does not finish, unless that receipt failed. Staff alerts also go to billing@nisccloud.com. A failed send is written on the order and shown on the order screen. An empty registrar balance schedules one retry after 15 minutes and one after an hour, then stops. Other failures are not retried, and an order a person already retried is left alone. Unit tests cover the rules. No email was sent and the order screen was not opened in a browser. Not committed or deployed |

### 3.2 Payments and checkout

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| PAY-01 | Server-side domain-transfer pricing (registry fee + margin); ignore `customerPriceAmount` | P0 | Backend | Done in code — **not sandbox-tested**, not committed. Re-checked 2 Dec 2026 after the edit: `resolveMainLineQuote` calls `resolveDomainTransferUpsellPriceKes` and returns KES. A handoff that still sends `customerPriceAmount` does not set the quote. The nPanel order floor already used the same function. The floor now refuses, before payment, a domain line whose price cannot be found, and refuses any domain line marked as a renewal that has no `existingSubscriptionId` (before, both were let through at the browser price). After payment a missing price is still only logged. The transfer request now records the registrar from the domain itself (a `.ke` name is KeNIC, anything else is the international registrar) and does not store the registrar cost sent by the browser. The charged amount is still the server quote. The cart no longer shows a 15-minute price countdown. The signed total lasts until the exchange-rate snapshot expires (at most 6 hours). If that passes while the cart is open, the page loads a new total on its own and only the new total can be paid. Hostinger tells a registering visitor that the email already has an account and offers log in, reset password, or a different email. Signup here still says the account exists. Hostinger credits its own balance when a paid order cannot be delivered or the paid amount does not match. Nisc Cloud has no balance wallet, so a paid checkout still becomes an order from the signed total, and a missing live price after payment is still only logged. Covered by `customer-order-price-floor.integration.test.ts` |
| PAY-02 | VDS and Dedicated margins configured | P0 | Owner | Not started |
| PAY-03 | Order created from the verified payment (M-Pesa query or Paystack reconcile) using the stored quote, not the browser's cart | P0 | Backend | Done in code — **untested in sandbox** (`storefront-order-completion.ts`). Re-checked 3 Dec 2026. A new card payment settles only after Paystack reconcile. A Jenga payment that was already started can still be confirmed. `initiateJengaCheckout` refuses before it charges |
| PAY-04 | Paystack: backend initialisation, InlineJS, signed webhook, verification, replay protection, for both KES and USD | P0 | Backend | Done in code on the public cart — **switched off** until `PAYSTACK_SECRET_KEY`, `PAYSTACK_ENABLED`, the currency flag (`PAYSTACK_KES_ENABLED` or `PAYSTACK_USD_ENABLED`) and the Paystack webhook are set (BIZ-01…03). Re-checked 3 Dec 2026. The nPanel buy, invoice and renewal screens do not offer Paystack; their card buttons stay commented out |
| PAY-05 | Sandbox test plan: forged callback, duplicate callback, underpayment, cart swap, another customer's reference, direct return URL, cancel/timeout/reversal, closed tab, audit trail | P0 | Backend | Not started (needs BIZ-06) |
| PAY-06 | Store terms acceptance on the server (terms version, timestamp, order reference) and reject orders without it | P1 | Backend | Not started — the checkbox is enforced in the browser only |
| PAY-07 | Recheck domain availability before payment; define refund or credit when registration fails after payment | P1 | Backend | Not started |
| PAY-08 | Return renewal prices in quotes and the catalogue for all domains | P2 | Backend | Not started |
| PAY-09 | Enable foreign zero-rating and foreign-currency eTIMS | P2 | Backend | Blocked by BIZ-04 |

### 3.3 Security and vulnerabilities

From the 10 November review and `security-audit-report.md`. Statuses below were re-read in source on 2 Dec 2026, or on 3 Dec 2026 where the text says so.

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| SEC-B1 | Role, tenant, ownership and entitlement checks on every Plesk, KeNIC, Zepo Canvas and certification endpoint; cross-tenant tests | P0 | Backend | Partial — re-checked 3 Dec 2026. Creating, updating, deleting, suspending or unsuspending a whole Plesk webspace, and listing or creating Plesk customers and domains, now require an HQ staff role in the database. Mail and DNS use the same site check as databases. DNS delete now also requires the site id, and both delete and update refuse a record that is not in that site's zone. Subdomain list, create and delete require the site id, and the parent domain must be a domain on that site; delete also requires the subdomain to be in that parent's list. WordPress list and get-by-id return only installations whose domain is a primary domain on a team the customer can read and that granted WordPress access. Plugin, theme, credential, update and install calls check the same thing. HQ staff are unchanged. A WordPress site on an add-on domain that is not stored as a primary domain is hidden from the customer. Starting a Zeepo Canvas generation, or reading one, now requires the same project access as opening the canvas. The job is filed on the project's team, not a team id from the browser. `zeepo-canvas-access.integration.test.ts` on the local database passes: the owner and a teammate can open the team project, a personal project stays with its owner, and a second customer gets not found for the project and its generation. Reading or cancelling a WordPress background task now requires the WordPress site id, WordPress access on that site, and the task itself must name that same site. The full Plesk body is no longer returned. Certification was not changed. KeNIC domain calls already refuse a domain the caller does not hold. Unlocking a domain, and reading or resetting its transfer code, now require the account owner or HQ staff on both KeNIC and OpenProvider. A teammate who can open the domain is refused, and the OpenProvider portfolio hides the transfer code from that teammate. Changing the OpenProvider lock uses the same check. Nameserver changes and domain info stay available to someone who holds the domain. Hostinger also blocks a shared user from editing domain contact details; that was not copied, because a team member who holds the domain can still update those details. `registrar-access.integration.test.ts` on the local database passes: the owner and HQ staff can unlock, a teammate who can open the domain cannot, and another customer is refused. The registrar is not called. The domain-matching helpers have a unit test. `hosting-access.integration.test.ts` on the local database, with Plesk stubbed, passes: the owner can open the site and a host under its domain, a second customer is refused before Plesk is called, a member with DNS read cannot open WordPress, HQ staff still can, a DNS record outside the zone is refused, and a subdomain parent or id that is not on the site is refused |
| SEC-B2 | Cryptographic verification and replay protection for Jenga and M-Pesa callbacks before any payment or invoice change | P0 | Backend | Partial — re-checked 3 Dec 2026. The public card button is Paystack for both KES and USD. `initiateJengaCheckout` now refuses before it charges. The M-Pesa callback does not settle from its body; it queries Daraja, then completes the order only if that query stored SUCCESS, and records an idempotency key. A Jenga return that was already started can still be confirmed. The Jenga IPN requires Basic Auth and refuses to run when the username or password is missing, matches amount, currency and reference, and uses an idempotency key. It does not make a second status call to Jenga. Not sandbox-tested |
| SEC-B3 | Close the MFA settings bypass; rate-limit sign-in and re-authentication; stop account enumeration (`storefront.auth.checkEmail`); revoke sessions on suspension | P0 | Backend | Partial — re-checked 2 Dec 2026. `POST /api/auth/mfa/settings/email-otp` now returns 403 and does not write settings. Enable and disable go through `POST /api/auth/mfa/verify` after the emailed code. That route now takes each guess with one atomic update, so parallel guesses cannot get past 5 per code, and a code can be consumed only once. A code is now tied to why it was sent: the stored hash is an HMAC of the server secret, the intent (sign-in, setup or disable) and the code, so a sign-in code cannot turn MFA off. Codes already emailed before this change stop working and a new one has to be requested. They still expire after 10 minutes. `storefront.auth.checkEmail` is not in the router. Signup still answers “An account with this email already exists.” Hostinger does the same and then offers log in, a password reset, or a different email, so that message was left. Sign-in rate limits were re-checked: in production, email sign-in is 5 attempts a minute and signup is 5 an hour. Password re-authentication now stops after 5 wrong passwords in 15 minutes. Suspending, banning or deactivating an account now deletes its sessions, and the next session read refuses an account that is not active. Not committed |
| SEC-B4 | Remove or isolate legacy FTP filesystem operations and SSRF paths; bind VPS SSH tickets to an authorised team, device and host | P0 | Backend | Partial — re-checked 3 Dec 2026. The SSH ticket is bound to the user and one device. A customer ticket must name a team that owns it; an agency-console ticket requires an agency role. The shell uses Hivelocity’s primary IP, not the address in the browser message. The host key is not pinned. The file manager can open only the shared hosting hostname (orion.nisccloud.com, or a host named in the server environment) on port 21, 990, or a configured FTP port. A browser-supplied address, an IP, or another port is refused. The calls that read or wrote a path on the API server's own disk are refused. The file manager no longer sends the FTP username or password. The server loads them from the hosting subscription, and the request log hides a password if one is still present in the address. The hosting page still shows the password to anyone who can open that site, so they can use a desktop FTP program. The server loads them from the Plesk hosting subscription, and a customer can open it only when that subscription is linked to a team they can read. Agency staff can still open a webspace by id, which is the agency console. `ftp-account.integration.test.ts` covers that on the local database with Plesk stubbed: the owner gets the hosting login, another signed-in user is refused, and an agency operator can open it by id. The host key is still not pinned. Not committed |
| SEC-B5 | Authenticate every state-changing webhook; fail closed when secrets are missing; idempotency and replay controls | P1 | Backend | Done in code — 4 Dec 2026. Image, canvas, agent and email-builder callbacks now refuse unless `REPLICATE_WEBHOOK_SIGNING_SECRET` is set and the signature matches. Resend refuses without `RESEND_WEBHOOK_SECRET` and ignores a repeat of the same event id. Amazon email notifications must carry a valid SNS signature. Background jobs refuse when the QStash signing keys are missing. The merchant M-Pesa callback asks Safaricom before it writes a status, and it does not notify the merchant unless that merchant has a webhook secret. Jenga, Paystack and the panel's own M-Pesa callback were already checked and were left as they are. Amounts and who can pay are unchanged. These callbacks stay quiet until the secrets are set in the environment. Not deployed |
| SEC-B6 | Encrypt domain transfer codes, FTP passwords, legacy OAuth/session tokens and backups; test off-host backup restores | P1 | Backend | Done in code — 4 Dec 2026. Domain transfer codes, hosting FTP passwords, social and Facebook page tokens, and the Google sign-in tokens are sealed in the database. Order metadata that holds a transfer code is sealed too. An older plaintext value still reads, so current domains and sign-ins keep working, and the next save seals it. A unit test seals a code, opens that stored string the way a restored backup would, and refuses it when the key is different. The sign-in session cookie and the password hash are not sealed: sealing the session would lock everyone out. A full Plesk backup restore was not run. Production needs `CUSTOMER_OAUTH_ENCRYPTION_KEY` or a new secret cannot be saved. Not deployed |
| SEC-B7 | Malware/phishing scanning before publishing customer sites, upload type controls, abuse reporting, takedown and quarantine (lesson from Hostinger's phishing problems) | P1 | Backend | Partial — 4 Dec 2026. The hosting file manager checks a file before it is stored. Programs (including a program renamed to look like a photo) are refused. A page that collects a password and sends it to another website is refused. The same check runs on a zip before anything from that zip is uploaded. PHP and a password form that stays on the site, including WordPress, are still allowed. There is no separate abuse inbox, no one-click takedown, and no full antivirus scan. Not deployed |
| SEC-B8 | Server-side rate limits and bot protection (e.g. Cloudflare Turnstile) on `storefront.leads.submit`, `auth.*` and payment initiation | P1 | Backend | Partial — 4 Dec 2026. Leads, checkout email codes and sign-in were already limited. Starting a payment is now limited to 6 tries in 10 minutes and 15 to 20 an hour, on the website and in the panel. One phone number can receive 5 M-Pesa prompts in 10 minutes, whether it is written as 07… or +254…. The pay dialog shows the Turnstile check when the site key is set, and the server checks that token when the secret is set. With no key, payment still works. A unit test covers the caps and the phone key. Not deployed |
| SEC-B9 | Stop sending raw KeNIC EPP XML to the browser | P2 | Backend | Done in code — 4 Dec 2026. The public `.ke` availability check now returns only the cleaned availability and price rows: no raw registry XML, no parsed copy, no login messages, and its failure messages are plain ("could not reach the registry") instead of the technical reason. The domain info call no longer returns raw or parsed registry XML either; it held the stored authorization value, so a teammate who is refused the transfer code could have read it there. A local test with a scripted registry covers the public check, a repeat search, a refused login, an unreachable registry and a teammate opening a domain, and it fails if the old fields come back. The four HQ-only registry tools (greeting, login, domain create, contact create) now return only the outcome (received, success and result code, or the created name and dates). The registry XML stays on the server, and the same local test covers them. No screen calls them. Not deployed |
| SEC-B10 | Alias tRPC procedure names that expose providers (`hivelocity.*`, `openProvider.*`) | P2 | Backend | Done in code — 4 Dec 2026. The panel and the website now call `vps.*`, `vpsPricing.*` and `registrar.*`. The old names are no longer procedures, so they do not appear in the browser network list. Permissions and the public domain-search rate limit follow the new names. The supplier stays in the server code and the database. Not deployed |
| SEC-W1 | Limit AI chat images to `storage.nisccloud.com` | P2 | Dev | Done in code — 4 Dec 2026. An AI chat image is accepted only when it is https on `storage.nisccloud.com` (port 443, no user or password in the address) or an in-browser mask. A host that merely contains that name, an older UploadThing or Cloudinary address, and http are refused. The server does not follow a redirect when it fetches one. A stored attachment on another host is left out of the chat the browser and the model see. The older agent chat uses the same rule. A unit test covers the host check. Chat markdown on the website and in the panel drops an image whose address is not that host, so a reply cannot load a tracking image. Not deployed |
| SEC-V1 | After fixes: authorisation and payment integration tests, dependency and secret scans, infrastructure review, independent penetration test | P0 before launch | Backend | Partial — 4 Dec 2026. A dependency scan reported 148 advisories (11 critical, 59 high, 63 moderate, 15 low). The sign-in library in the working tree is now 1.7.29, up from 1.5.2, which covers the two critical sign-in notices. A fresh scan no longer lists those two notices. No new database column. Email sign-in, Google sign-in, and the existing attempt limits are unchanged. The auth package, the API server, and the panel type-check with 0 errors. A memory test confirms the attempt counter still stops at the same limit. The only Next.js app is the docs site, not the panel or the public website, and several of its critical notices apply to Windows hosts. A search of tracked files found no live cloud key. The Jenga card guide has a shortened sample key, not a production key. The access tests named under SEC-B1 were already run on the local database. An outside penetration test has not been done. Before production, confirm there are no two account rows for the same provider and account id. Not committed or deployed |

### 3.4 Currency

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| CUR-01 | Deploy location and FX endpoints (see OPS-02, OPS-03) | P0 | Backend | Not started |
| CUR-02 | Decide the nPanel account setting (DEC-01), then keep or remove `display-currency-preference.tsx` and the preference API | P2 | Owner → Dev | Waiting on decision |
| CUR-03 | Show the currency source on the cart (e.g. "Prices in USD based on your location") now the navbar selector is gone | P2 | Dev | Not started — recommendation |
| CUR-04 | Only show USD when USD can be paid. Card checkout is Paystack for KES and USD. The website keeps foreign visitors on KES until the server has `PAYSTACK_ENABLED=true` and `PAYSTACK_USD_ENABLED=true`. The KES card option appears only when `PAYSTACK_KES_ENABLED=true` as well (checked via `storefront.payment.getPaystackAvailability`) | P0 | Dev | Done — not deployed. Turning the flags on, with `PAYSTACK_SECRET_KEY` and the Paystack webhook, switches the card button on |

### 3.5 Domains

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| DOM-01 | Keep the KeNIC EPP session alive and allow parallel checks (cold `.co.ke` search can take ~1 minute) | P1 | Backend | Partial — 4 Dec 2026. A warm KeNIC session and a serial queue already exist. OpenProvider search now marks names with live DNS as taken in under half a second, skips WHOIS by default, and the website no longer re-applies the margin on public prices. Empty DNS still waits on the registrar. KeNIC is still one check at a time and a cold login can still be slow. Taken names now read "Already registered" instead of registry text such as "(00) The domain exists" or "in use" (4 Dec 2026 live test: KeNIC first call 5.8 s then 0.85 s, OpenProvider 1.2–3.9 s). Also 4 Dec: the KeNIC session now stays open up to 30 idle minutes with a <hello/> every 4 minutes; typing in the search box warms up KeNIC and OpenProvider (throttled to once per 3 minutes, own rate limit); OpenProvider keeps its sign-in token in server memory, so it no longer signs in on every search when Redis is missing. A scripted-registry test covers warm-up and session reuse. Locally OpenProvider went from 2.8 s to 0.8 s. KeNIC could not be reached from this machine, and the 4-minute keep-alive timer has no test. Committed locally, not pushed |
| DOM-02 | Cache registry fees for hours instead of per quote | P1 | Backend | Not started |
| DOM-03 | Provider-side transfer status and EPP validation feeding the nPanel transfer list | P2 | Backend | Not started — UI polls every 30 s already |

### 3.6 Claims and content fixes (developer side)

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| CLM-01 | Remove "24/7" human support wording on `/help` and in `public/llms.txt`; replace "within 24 hours" on `/contact` with "within one working day" | P1 | Dev | In progress: `/contact` done 11 Nov 2026; `/help` and `llms.txt` still open |
| CLM-02 | Change "99.9% uptime SLA" to "uptime target" and remove "500+ businesses", "300+ campaigns" and ownership comparisons in Zepo AI prompts (`zeepo-ai/prompts.js`, `zeepo-agent/prompts.js`) | P1 | Dev | Not started |
| CLM-03 | Remove or qualify fixed timelines (website 10/14/21 days, "live in hours", WordPress "2 to 3 minutes", domain "within minutes") | P1 | Dev | Not started (waiting on EVD-13) |
| CLM-04 | Remove "thousands of customers" (About), KES 50M ad spend and the named byline, Zepo ROI and WhatsApp statistics in blog posts | P1 | Dev | Not started (waiting on EVD-16) |
| CLM-05 | Fix "no extra transfer fee" (home FAQ), "so you stay online" (pricing FAQ), "never compromises" (dedicated CTA), "30 days notice" (`llms.txt`), paid-ads "how many leads and sales each campaign generated" | P1 | Dev | Not started |
| CLM-06 | Fix stale blog prices ("shared hosting at KES 350/mo"; live starter is KES 149) | P2 | Dev | Not started |
| CLM-07 | Align catalogue data: "SSD" vs NVMe, "guarantee" vs target, Basic FTP count, Basic billed yearly, non-round prices, missing dedicated plan names, raw SKUs as plan names | P2 | Backend | Not started — the website corrects some at display time |

### 3.7 Website features

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| FEA-01 | Hybrid email savings calculator (Nisc Mail mixed with Microsoft 365 / Google Workspace) | P2 | Dev | Not started — needs verified seat and licence prices |
| FEA-02 | Deeper SEO and paid-media content: technical/on-page/off-page, wider search discovery, budget optimisation, remarketing, measurement — as methods, not promised results | P2 | Dev | Partial — some on `/services/paid-ads` |
| FEA-03 | Real nPanel screenshots, redacted, labelled as real; transformed into editorial compositions | P2 | Dev | Partial — `visualKind="npanel-product-view"` support exists; no screenshots yet (DEC-09) |
| FEA-04 | Server-side 301s for any remaining legacy URLs (`/services/marketing` → `/services`) and sitemap/canonical updates | P2 | Dev | Partial — `/services/zeepo-ai` redirect done |

### 3.7a Page content standard (set on Web Hosting, 11 Nov 2026)

Every product and service page should follow the Web Hosting pattern when it is reviewed:

- Long-form content is spread through the page where each question arises, not dumped in one block. Use the `contentSlots` option on `ServicePageShell` (`afterPricing`, `afterShowcase`, `afterProcess`, `beforeFaq`) and the answer-first blocks in `src/pages/_components/ContentBlocks.tsx`.
- Each section opens with a one- or two-sentence direct answer to its heading (for search and AI answers), then the detail.
- Typical slots: "which plan/package fits" after pricing; a comparison table with the current product highlighted after the showcase; migration or onboarding steps after the process; a plain-language "what is…" explanation, local payment notes and a glossary before the FAQ.
- FAQs answer real buyer questions directly; the FAQ structured data is generated from the visible FAQ.
- Only owner-confirmed facts; no invented figures, rankings or guarantees.
- No filler that points at other parts of the page, such as "Live prices are shown in the plans below" or "…shown on each live plan".
- Readable sizes: body text 16–17px, supporting text at least 15px, small labels at least 12px.
- When a page with the short `ServiceDecisionGuide` (WordPress, Business Email, Website Design, SEO, E-commerce) gets the new content, fold those paragraphs into it.

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| CNT-01 | Apply the content standard to each remaining product and service page as it is reviewed | P1 | Dev | In progress — checked 11 Nov 2026. Done: Web Hosting, WordPress Hosting, Business Email, VPS, VDS, Dedicated Servers (all four slots, answer-first). Still the short guide or no long-form slots: Website Design, SEO, E-commerce, Brand Identity, Paid Ads, Social Media, Email Marketing, Zepo AI, Domains, SSL, Domain Transfer, Agency Hosting, Microsoft 365, Google Workspace, Transfer Hosting, Hybrid Email, and the security service pages |

### 3.8 Design, UX and accessibility

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| UX-01 | Add a "Skip to main content" link | P1 | Dev | Done 11 Nov 2026 — hidden until keyboard focus |
| UX-02 | Fix the homepage closing button: sky-blue text on white is about 2.1:1 contrast (`HomeClosing.tsx`) | P1 | Dev | Done 11 Nov 2026 — “Discuss your project” icon darkened; sky card text already passed |
| UX-03 | Raise small `text-white/45` text on the closing CTA to at least 4.5:1 (`closing-cta.tsx`) | P1 | Dev | Done 11 Nov 2026 — dark-banner text raised to white/90 |
| UX-11 | Manual keyboard and screen-reader pass; Lighthouse and real-user Core Web Vitals | P1 | Dev | Partial 11 Nov 2026 — home, Web Hosting, cart and contact checked; clear label and focus fixes made. Lighthouse a11y 100 / 95 / 96 / 95 on the dev server. Remaining contrast is brand sky on white |
| UX-04 | Make "Create account" a link, not a button | P2 | Dev | Not started |
| UX-05 | Replace the rainbow colours on About "Core values" with brand colours | P2 | Dev | Not started |
| UX-06 | Use the existing type scale (`.type-h1` etc.) instead of hard-coded sizes; reserve Space Mono for real technical data; drop uppercase mono labels | P2 | Dev | Not started |
| UX-07 | Stop colouring one phrase in every headline sky blue | P2 | Dev | Not started |
| UX-08 | Reduce remaining continuous animations (Build/Run/Grow spins and pings, CSS loops, closing CTA glow/orbit) | P2 | Dev | Partial — shared section entrances removed |
| UX-09 | Three standard section gaps and three corner radii | P2 | Dev | Not started |
| UX-10 | Add a visually hidden H1 on `/cart` | P2 | Dev | Not started |
| UX-12 | Hub artwork for `/hosting` and a newer illustration for `/hosting/domains` | P2 | Dev | Not started |
| UX-13 | Self-host or replace Unsplash images on About | P2 | Dev | Not started |

### 3.9 Performance and tidy-up

| ID | Task | Pri | Who | Status |
| --- | --- | --- | --- | --- |
| TEC-01 | Cache or pre-render server plan lists (VPS/VDS/Dedicated take 5–20 s cold) | P1 | Backend | Not started |
| TEC-02 | Split the main JavaScript bundle (~965 KB, 293 KB gzipped) | P2 | Dev | Not started |
| TEC-03 | Compress the four client logos over 90 KB | P2 | Dev | Not started |
| TEC-04 | Delete unused `showcase-stages.tsx` (~3,700 lines), `BentoFeatures.tsx` and `feature-01/*` | P2 | Dev | Not started |
| TEC-05 | Confirm Vercel Web Analytics is enabled | P2 | Owner/Dev | Not started |
| TEC-06 | Start the local database (Docker Desktop) so plans, cart and checkout can run fully locally | P2 | Dev | Not started |

---

## 4. Recommendations (not yet requested)

- **Show currency on the cart** (CUR-03): with the selector gone, a short "Prices in USD based on your location" line on the cart avoids surprise for visitors using a VPN or travelling.
- **Let support override currency for a customer** if a foreign customer needs to pay in KES, since visitors can no longer switch themselves.
- **Do the security P0s before marketing USD to foreign customers.** Foreign traffic increases abuse and fraud attempts.
- **Learn from Hostinger's history:** scan new sites for phishing and malware, limit what free or preview sites can publish, and have a fast takedown process (SEC-B7). Store passwords hashed only and keep dependencies current.
- **Keep Kenya-specific advantages (KeNIC, M-Pesa, KES pricing) as supporting evidence,** not the headline, so Nisc Cloud reads as a premium technology company.
- **Publish exact support hours** once EVD-05 is answered; vague hours are the most repeated claim problem.

---

## 5. What is built — status by feature

Nothing below is deployed. "Done" means the code is committed and passed type checks, lint and the production build.

### Fully implemented (done — not deployed)

- Currency follows location (Kenya and unknown → KES, elsewhere → USD); navbar selector removed; USD falls back to genuine KES prices if the rate fails **or USD card payment (Paystack) is switched off**. Tested locally as a US visitor with USD payment off (KES), on (USD), and with a forced rate failure (KES).
- Exchange-rate service with Redis cache (`fx-rates.ts`).
- Signed server quotes last as long as the exchange-rate snapshot (at most 6 hours). The cart does not show a countdown. If the signature lapses, the cart loads a new total by itself. The payment dialog uses a snapshot taken when it opens.
- Multi-currency fields on orders, payments and invoices (migrations 0072–0073); reports avoid mixed-currency totals.
- Currency, tax, quote and Paystack HMAC unit tests (`currency-checkout.test.ts`).
- Build/Run/Grow positioning across the site, with automation across all three; services hub updated.
- Separate page structures for cloud products and managed services; Platform page restructured around nPanel.
- Product and service page content rewritten so each section has a distinct purpose.
- Brand identity page expanded with strategy content.
- Pricing loading, slow, retry and unavailable states. A dead checkout link still says it has expired. The old 15-minute price countdown is gone.
- Decorative entrance and hover motion removed from shared sections; illustrations back on the light/neutral style; sample-data captions removed.
- First batch of claims qualified (support, partnership, delivery, ownership, cancellation, hosting inclusions) and recorded in `trust-claims-inventory.md`.
- Website security headers and CSP, client forwarding headers stripped, dependency upgrades, malformed URL handling (SEC-06 to SEC-09).
- Real 404s on the Bun host and generated `vercel.json`.
- `/services/zepo-ai` canonical with server-side redirect from `/services/zeepo-ai`.
- Contact and enquiry forms: privacy notice, optional marketing consent, matching honeypot and timing checks.
- Stable homepage hero (no typing animation); compact static CA/KeNIC credentials.

### Partially implemented

| Feature | Done | Still missing |
| --- | --- | --- |
| Paystack | Public cart, KES and USD: backend, InlineJS, signed webhook, verification, replay protection | Secret key, currency flags, webhook, sandbox tests. Hidden until those are set. nPanel buy, invoice and renewal have no Paystack button (PAY-04) |
| M-Pesa settlement | Daraja query, exact amount, order from the verified payment | Sandbox tests (SEC-B2, PAY-05). Jenga is not offered for a new card payment; an already-started Jenga payment can still be confirmed |
| Tax | 16% VAT, KES fiscal equivalents, tax evidence stored | Zero-rating and foreign-currency eTIMS (BIZ-04) |
| Saved currency preference | Database column, API, nPanel setting | Website no longer uses it; decision pending (DEC-01) |
| Guided domain transfer | Eligibility, EPP help, DNS preparation, retries, nPanel polling | Provider-side status and EPP validation (DOM-03) |
| Terms acceptance | Required checkbox at checkout | Not stored or enforced by the server (PAY-06) |
| Anti-spam | Browser honeypot and timing check | Server-side limits and bot protection (SEC-B8) |
| KeNIC lookups | Shared queued client, 60 s timeout, wait notice, retry, 30-minute keep-alive and warm-up while typing | Parallel KeNIC checks (DOM-01); quote fee caching (DOM-02) |
| Claims | Many qualified | Evidence from owner (section 2.2), remaining fixes (section 3.6) |
| Real nPanel screenshots | Component support | Screenshots and approval (FEA-03) |
| SEO / paid-media depth | Some methods on paid ads | Full content (FEA-02) |

### Not started

Hybrid email calculator (FEA-01) · backend security P0/P1 fixes (SEC-B1…B8) · abuse inbox and full antivirus (SEC-B7 is only the file-manager check) · penetration test · status page · renewal prices for all domains · catalogue clean-up · remaining content-standard pages (CNT-01) · bundle splitting. Server-side transfer pricing (PAY-01) is done in code and still needs a sandbox quote. SEC-B5, SEC-B6, SEC-B9, SEC-B10 and SEC-W1 are done in the working tree (4 Dec 2026) and are not committed. Type checking is on for the panel, API, server, database, auth, shared UI, invoice, location and cart, and each of those checks exits with 0 errors.

---

## 6. Finished items log

Move rows here when done, with the date and commit.

| Date | ID | What | Commit |
| --- | --- | --- | --- |
| 4 Dec 2026 | OPS-11 | A failed order tells the customer the payment is in, copies staff alerts to billing@nisccloud.com, records a failed send on the order, and retries an empty registrar balance twice | Working tree, not committed |
| 4 Dec 2026 | OPS-09 | `react` and `react-dom` pinned to 19.2.7 so order, payment, resend and sign-up emails render on the live image (Bun 1.3.4). Version 19.3.1 broke them from 9 Nov. Tested on Bun 1.3.4 and 1.4.4 in production mode | Working tree, not committed |
| 4 Dec 2026 | OPS-10 | Email Builder shows the reason a build failed and lets the person try again after a failed first build | Working tree, not committed |
| 4 Dec 2026 | SEC-V1 | The sign-in library is 1.7.29 in the working tree, up from 1.5.2, so the two critical sign-in notices are covered. No new database column. Auth, the API server, and the panel type-check cleanly. An outside penetration test is still to be done | Working tree, not committed |
| 4 Dec 2026 | SEC-B8 | Starting a payment is limited to 6 tries in 10 minutes. One phone can receive 5 M-Pesa prompts in that time. The pay dialog asks for the Turnstile check when that key is set | Working tree, not committed |
| 4 Dec 2026 | SEC-B7 | The hosting file manager refuses a program, or a page that sends a password to another website, before the file is stored. A zip is checked the same way. No abuse inbox yet | Working tree, not committed |
| 4 Dec 2026 | SEC-B6 | Transfer codes, FTP passwords and OAuth tokens are sealed in the database. Older plaintext still reads. A unit test opens a sealed value the way a restored backup would, and refuses it with the wrong key | Working tree, not committed |
| 4 Dec 2026 | SEC-B5 | Webhooks that change an image, an email, a design or a merchant payment now refuse the call when the signature or secret is missing. The merchant M-Pesa callback asks Safaricom before it writes a status | Working tree, not committed |
| 4 Dec 2026 | SEC-B10 | Server procedures no longer use the names hivelocity or openProvider. The panel and website call vps, vpsPricing and registrar | Working tree, not committed |
| 4 Dec 2026 | SEC-W1 | AI chat images load only from https://storage.nisccloud.com. The server refuses any other host and does not follow a redirect. Chat markdown on the website and in the panel drops any other image | Working tree, not committed |
| 4 Dec 2026 | SEC-B9 | The public `.ke` check, domain info, and the four HQ registry tools (greeting, login, domain create, contact create) no longer return the registry's raw reply | Working tree, not committed |
| 4 Dec 2026 | — | Type checking is on for the panel, API, server, database, auth, shared UI, invoice, location and cart. Each check exits with 0 errors | Working tree, not committed |
| 11 Nov 2026 | CNT-01 | Content standard confirmed on Web Hosting, WordPress, Business Email, VPS, VDS and Dedicated. Business Email was already done; the earlier “WordPress only” note was stale | Working tree, not committed |
| 11 Nov 2026 | UX-01, UX-02, UX-03 | Skip link, homepage closing contrast, dark closing-banner text | Working tree, not committed |
| 11 Nov 2026 | UX-11 | Keyboard and label pass on home, Web Hosting, cart and contact. Lighthouse recorded; scores not chased | Working tree, not committed |
| 10 Nov 2026 | — | Location-based currency, KES fallback, selector removed | `0a31be52` |
| 10 Nov 2026 | — | Account currency preference, migration 0074, payment snapshot, Build/Run/Grow pages, claims batch | `bddb7190` |

---

## 7. Running it locally

The local website sends `/api` calls to the live server by default (`VITE_NPANEL_SERVER_URL`). To test the new location and exchange-rate endpoints before they are deployed:

```powershell
# Terminal 1 — API server on port 8050 (apps/server/.env uses a local database on 127.0.0.1:54322)
cd apps/server
bun run dev

# Terminal 2 — website; only storefront.location.* and payment.getPaystackAvailability go to the local API
# (start Terminal 1 with PAYSTACK_ENABLED, PAYSTACK_SECRET_KEY, and PAYSTACK_USD_ENABLED or PAYSTACK_KES_ENABLED to show that card option)
cd apps/www.nisccloud.com
$env:DEV_LOCATION_API_URL='http://127.0.0.1:8050'
$env:DEV_SIMULATE_COUNTRY='US'   # leave out to behave as a Kenyan or unknown visitor
bun run dev
```

These two variables only affect the Vite dev server. Plans, cart and checkout still come from the live server until the local database runs (TEC-06).

## 8. Detail documents

- `NISC-CLOUD-WEBSITE-STRATEGY.md` (repo root) — strategy and dated change log
- `design/trust-claims-inventory.md` — every claim and its status
- `design/ux-content-proposal-2026-11-09.md` — UX proposal, claims register F1–F32, acceptance checklist
- `design/frontend-design-audit-2026-11-10.md` — design audit and approval items
- `design/security-audit-report.md` — website security findings and payment test plan
- `design/pre-launch-remediation-log.md` — backend actions B-1 to B-14 and commerce findings
- `design/launch-readiness-report.md` — 7 Nov launch audit (P0/P1/P2)
- `design/commerce-architecture.md` — how website, nPanel and provisioning connect
