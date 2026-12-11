import { planTermPrice } from "./plan-catalog.ts";
import type { SharedHostingPricingData } from "./vps-plans-api.ts";

/** A Nisc Mail plan as a bundle of mailboxes at a monthly price, excluding VAT. */
export type MailBundle = { name: string; mailboxes: number; monthlyKes: number };

export type MailCover = { name: string; count: number; mailboxes: number; monthlyKes: number };

export type HybridEstimate = {
  /** Every user on the suite licence. */
  allSuiteKes: number;
  /** Suite licences for suite users plus Nisc Mail for everyone else. */
  hybridKes: number;
  suiteKes: number;
  mail: MailCover | null;
};

/** Nisc Mail plans with a price and a mailbox count, read from the live catalogue. */
export function mailBundlesFromCatalogue(data: SharedHostingPricingData): MailBundle[] {
  const mailboxIndex = data.productFeatures.findIndex((f) => /mail\s*box/i.test(f.label));
  if (mailboxIndex < 0) return [];
  return data.plans.flatMap((plan) => {
    const monthlyKes = planTermPrice(plan.niscPrice, plan.billingCycle, "MONTHLY");
    const value = plan.featureValues[mailboxIndex];
    const mailboxes = value?.available ? parseInt(value.valueOverride ?? "", 10) : NaN;
    if (monthlyKes <= 0 || !Number.isFinite(mailboxes) || mailboxes <= 0) return [];
    return [{ name: plan.name, mailboxes, monthlyKes }];
  });
}

/** Cheapest way to cover `needed` mailboxes with copies of a single plan. */
export function cheapestMailCover(bundles: MailBundle[], needed: number): MailCover | null {
  if (needed <= 0) return null;
  let best: MailCover | null = null;
  for (const b of bundles) {
    const count = Math.ceil(needed / b.mailboxes);
    const monthlyKes = count * b.monthlyKes;
    if (!best || monthlyKes < best.monthlyKes) best = { name: b.name, count, mailboxes: count * b.mailboxes, monthlyKes };
  }
  return best;
}

export function estimateHybrid(input: {
  totalUsers: number;
  suiteUsers: number;
  suiteUsdPerUser: number;
  usdToKes: number;
  bundles: MailBundle[];
}): HybridEstimate {
  const total = Math.max(0, Math.floor(input.totalUsers));
  const suiteUsers = Math.min(total, Math.max(0, Math.floor(input.suiteUsers)));
  const perUserKes = input.suiteUsdPerUser * input.usdToKes;
  const mail = cheapestMailCover(input.bundles, total - suiteUsers);
  const suiteKes = suiteUsers * perUserKes;
  return {
    allSuiteKes: Math.round(total * perUserKes),
    suiteKes: Math.round(suiteKes),
    hybridKes: Math.round(suiteKes + (mail?.monthlyKes ?? 0)),
    mail,
  };
}
