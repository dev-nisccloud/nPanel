import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { formatCurrency } from "@/lib/currency.ts";
import { estimateHybrid, mailBundlesFromCatalogue, type MailBundle } from "@/lib/hybrid-email-estimate.ts";
import { fetchEmailHostingPlansPublic, fetchExchangeRatesPublic } from "@/lib/vps-plans-api.ts";
import { trackEvent } from "@/lib/track.ts";
import { LICENCE_VENDORS } from "@/pages/_components/LicencePlansSection.tsx";

type VendorKey = keyof typeof LICENCE_VENDORS;

const QUOTE_HREF = "/contact?service=launch&serviceName=Enterprise%20Hybrid%20Email";

function NumberField({
  id,
  label,
  value,
  onChange,
  step = 1,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className="mt-1.5 h-10"
      />
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Indicative monthly cost of an all-suite setup versus a hybrid one. Every input stays editable. */
export function HybridCostEstimate() {
  const [vendorKey, setVendorKey] = React.useState<VendorKey>("microsoft-365");
  const vendor = LICENCE_VENDORS[vendorKey];
  const pricedPlans = vendor.plans.filter((p) => p.annual != null);
  const [planName, setPlanName] = React.useState(pricedPlans[0]?.name ?? "");
  const [usdPerUser, setUsdPerUser] = React.useState(pricedPlans[0]?.annual ?? 0);
  const [totalUsers, setTotalUsers] = React.useState(50);
  const [suiteUsers, setSuiteUsers] = React.useState(10);
  const [usdToKes, setUsdToKes] = React.useState(0);
  const [bundles, setBundles] = React.useState<MailBundle[] | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchEmailHostingPlansPublic()
      .then((data) => active && setBundles(mailBundlesFromCatalogue(data)))
      .catch(() => active && setBundles([]));
    fetchExchangeRatesPublic()
      .then((rate) => active && rate && setUsdToKes((current) => current || Math.round(rate * 100) / 100))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const choosePlan = (key: VendorKey, name: string) => {
    const plan = LICENCE_VENDORS[key].plans.find((p) => p.name === name && p.annual != null);
    setVendorKey(key);
    setPlanName(name);
    if (plan?.annual != null) setUsdPerUser(plan.annual);
  };

  const ready = bundles != null && bundles.length > 0 && usdToKes > 0;
  const estimate = ready ? estimateHybrid({ totalUsers, suiteUsers, suiteUsdPerUser: usdPerUser, usdToKes, bundles }) : null;
  const difference = estimate ? estimate.allSuiteKes - estimate.hybridKes : 0;
  const kes = (n: number) => formatCurrency(n, "KES");

  return (
    <section id="estimate" aria-labelledby="estimate-heading" className="scroll-mt-24 border-t border-border py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="text-sm font-semibold text-primary">Cost estimate</p>
        <h2 id="estimate-heading" className="type-h2 mt-3">
          Compare an all-suite setup with a hybrid one.
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          An indicative monthly figure, excluding VAT, from the vendor&apos;s published list price and current Nisc Mail plans.
          Change any number to match your organisation.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="estimate-plan" className="text-sm font-medium">
                Cloud suite licence
              </label>
              <select
                id="estimate-plan"
                value={`${vendorKey}|${planName}`}
                onChange={(e) => {
                  const [key, name] = e.target.value.split("|") as [VendorKey, string];
                  choosePlan(key, name);
                }}
                className="mt-1.5 h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm dark:bg-input/30"
              >
                {(Object.keys(LICENCE_VENDORS) as VendorKey[]).map((key) => (
                  <optgroup key={key} label={LICENCE_VENDORS[key].title}>
                    {LICENCE_VENDORS[key].plans
                      .filter((p) => p.annual != null)
                      .map((p) => (
                        <option key={p.name} value={`${key}|${p.name}`}>
                          {LICENCE_VENDORS[key].title} {p.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <NumberField id="estimate-total" label="Total users" value={totalUsers} onChange={setTotalUsers} />
            <NumberField id="estimate-suite" label="Users who need the full suite" value={suiteUsers} onChange={setSuiteUsers} />
            <NumberField
              id="estimate-usd"
              label="Licence price (US$ per user per month)"
              value={usdPerUser}
              onChange={setUsdPerUser}
              step={0.01}
              hint={`List price checked on ${vendor.checkedOn}, annual commitment.`}
            />
            <NumberField
              id="estimate-fx"
              label="Exchange rate (KES per US$)"
              value={usdToKes}
              onChange={setUsdToKes}
              step={0.01}
              hint="Filled from today's rate. Your quote uses the rate on the day."
            />
          </div>

          <div className="flex flex-col rounded-2xl border border-border bg-muted/30 p-6" aria-live="polite">
            {estimate ? (
              <>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-card p-4">
                    <dt className="text-xs font-medium text-muted-foreground">Everyone on {vendor.title}</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums">{kes(estimate.allSuiteKes)}</dd>
                    <dd className="text-xs text-muted-foreground">per month</dd>
                  </div>
                  <div className="rounded-xl border border-primary/40 bg-card p-4">
                    <dt className="text-xs font-medium text-muted-foreground">Hybrid</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums">{kes(estimate.hybridKes)}</dd>
                    <dd className="text-xs text-muted-foreground">per month</dd>
                  </div>
                </dl>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  Hybrid = {Math.min(suiteUsers, totalUsers)} {vendor.title} licences ({kes(estimate.suiteKes)})
                  {estimate.mail
                    ? ` + ${estimate.mail.count} × Nisc Mail ${estimate.mail.name} covering ${estimate.mail.mailboxes} mailboxes (${kes(estimate.mail.monthlyKes)})`
                    : ""}
                  .
                </p>
                <p className="mt-3 text-sm font-semibold">
                  {difference > 0
                    ? `Estimated difference: ${kes(difference)} a month.`
                    : "On these numbers, a hybrid setup would not cost less."}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {bundles != null && bundles.length === 0
                  ? "Current Nisc Mail prices could not be loaded. Ask us for a quotation instead."
                  : "Loading current Nisc Mail prices and today's exchange rate…"}
              </p>
            )}
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              This is an estimate, not a quotation or a promise of savings. It excludes VAT, migration, mail routing
              setup and support. Your quotation sets the actual KES price per licence.
            </p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Button asChild className="gap-2 rounded-[10px] font-semibold">
                <Link to={QUOTE_HREF} onClick={() => trackEvent("hybrid_estimate_quote_click", { vendor: vendorKey })}>
                  Get an annual quotation
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-[10px] font-semibold">
                <Link to="/hosting/email#plans">Buy Nisc Mail online</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
