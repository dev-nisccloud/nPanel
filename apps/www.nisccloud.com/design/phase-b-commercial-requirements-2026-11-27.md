# Phase B4: commercial requirements for Microsoft 365, Google Workspace and Agency Hosting

27 November 2026. Branch `npanel-ai-updates`. Nothing in this document is live: no catalogue product, price or plan was created, and nothing was activated.

## Where things stand today

- **Microsoft 365** (`/hosting/microsoft-365`) and **Google Workspace** (`/hosting/google-workspace`) show the vendors' USD list prices (`LICENCE_VENDORS` in `src/pages/_components/LicencePlansSection.tsx`, checked 8 November 2026). Every button opens the contact form ("Get a KES quote"). There is no catalogue product, no cart service type and no provisioning integration for either vendor in `packages/api` or `packages/db`.
- **Agency Hosting** (`/hosting/agency`) has three named options ("Launch your portfolio", "Grow your agency", custom) that all open the contact form. The platform has a `RESELLER_HOSTING` hosting type (Plesk, `packages/api/src/routers/hosting-plans.ts`, `service-subscriptions.ts`), but no public catalogue plan uses it and the storefront cart has no agency service type.
- **Enterprise Hybrid Email** (`/hosting/hybrid-email`) is quotation-led. It now has a cost estimate (see the end of this document).

## Requirements table

Values marked **Decision** are for Nisc Cloud to supply. Nothing was assumed.

| Product | Existing ID | Required catalogue product | Vendor SKU | Billing period | Supplier cost | Proposed price (KES) | VAT | Licence commitment | Renewal | Provisioning | Managed options | Outstanding decision |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Microsoft 365 Business Basic | None | Licence product, per user, service type for the cart (for example `microsoft_365`) | CSP NCE SKU from the distributor price list. **Decision** | Monthly billing on an annual term (NCE annual), plus optional monthly term | **Decision** (distributor price) | **Decision** | 16% on top, as for every other product | Annual NCE term cannot be reduced mid-term. Monthly term costs more | Auto-renews unless cancelled inside the vendor's cancellation window | Manual through the partner portal until a CSP API integration exists | Migration, tenant setup, user onboarding (quoted) | Distributor, KES price, whether monthly term is offered, who bears FX risk |
| Microsoft 365 Business Standard | None | As above | As above. **Decision** | As above | **Decision** | **Decision** | 16% | As above | As above | As above | As above | As above |
| Microsoft 365 Business Premium | None | As above | As above. **Decision** | As above | **Decision** | **Decision** | 16% | As above | As above | As above | As above, plus device management setup | As above |
| Google Workspace Business Starter | None | Licence product, per user, service type for the cart (for example `google_workspace`) | Reseller SKU from Google or the distributor. **Decision** | Annual plan (paid monthly or yearly) or Flexible plan (monthly) | **Decision** | **Decision** | 16% | Annual plan: one-year commitment. Flexible: none | Annual plan renews at term end; Flexible continues monthly | Manual through the reseller console until an API integration exists | Migration, domain verification, onboarding (quoted) | Reseller route, KES price, which plans to offer (Annual, Flexible or both) |
| Google Workspace Business Standard | None | As above | As above. **Decision** | As above | **Decision** | **Decision** | 16% | As above | As above | As above | As above | As above |
| Google Workspace Business Plus | None | As above | As above. **Decision** | As above | **Decision** | **Decision** | 16% | As above | As above | As above | As above | As above |
| Google Workspace Enterprise | None | Quote only. No catalogue product | Not applicable | Quoted | Quoted | Quoted | 16% | Quoted | Quoted | Manual | Quoted | Keep as "Talk to Sales" |
| Agency Hosting, Launch your portfolio | Contact form only. Platform type `RESELLER_HOSTING` exists | Hosting plan with `hostingSubType: RESELLER_HOSTING`, listed in a public pricing procedure | Plesk reseller service plan. **Decision** | Monthly, and optionally yearly at the same monthly rate (as other hosting) | **Decision** (server cost share) | **Decision** | 16% | None | Same price on renewal unless the catalogue says otherwise | Automated through the existing Plesk integration, if the reseller plan is mapped | Managed updates and support (quoted) | Resources per tier (sites, storage, traffic), price, whether white-label is included |
| Agency Hosting, Grow your agency | As above | As above | As above. **Decision** | As above | **Decision** | **Decision** | 16% | None | As above | As above | As above | As above |
| Agency Hosting, custom infrastructure | As above | Quote only | Not applicable | Quoted | Quoted | Quoted | 16% | Quoted | Quoted | Manual | Quoted | Keep as a quote |

## What the website needs once the decisions are made

1. Create the catalogue products and plans in nPanel admin (not done here).
2. Add a public pricing procedure for each, in the same shape as `products.getEmailHostingPlansForPricing`.
3. Add the cart service types to `src/lib/billing-cycle.ts` and `src/lib/storefront-cart-url.ts`, and switch the cards from "Get a KES quote" to "Add to cart".
4. Add the procedures to the build-time price snapshot (`hostingPricingFetcher` in `src/lib/vps-plans-api.ts`) so the prices are visible to crawlers.
5. Change `action: "quote"` to `"plans"` for these products in `src/pages/hosting/_components/cloud-catalog.ts`.

## Hybrid email cost estimate

Built on `/hosting/hybrid-email#estimate` (`HybridCostEstimate.tsx`, logic and tests in `src/lib/hybrid-email-estimate.ts`).

- **Inputs, all editable:** suite and plan, total users, users who need the full suite, US$ licence price per user (pre-filled from the vendor list price and its "checked on" date), and KES per US$ (pre-filled from `publicPricing.getExchangeRatesPublic`).
- **Nisc Mail cost:** read from the live catalogue (`products.getEmailHostingPlansForPricing`). It picks the cheapest single plan that covers the remaining mailboxes, using the "Mail boxes" feature value of each plan.
- **Output:** monthly all-suite figure, monthly hybrid figure, and the breakdown. When hybrid is not cheaper it says so.
- **Wording:** "This is an estimate, not a quotation or a promise of savings. It excludes VAT, migration, mail routing setup and support."
- **Paths:** "Get an annual quotation" (enterprise) and "Buy Nisc Mail online" (self-service).
- **Not touched:** mail routing, DNS, MX records, tenants.
- **Limitation:** vendor list prices are not Nisc Cloud's KES resale prices. Once the decisions above are made, the estimate should read the catalogue prices instead of the list prices.
