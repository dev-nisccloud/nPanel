/**
 * Customer entitlements for the SEO Suite: which procedures customers may call, what each paid
 * lookup costs in SEO data credits, and how the monthly allowance is metered.
 *
 * The allowance comes from the subscription usage row (copied from the plan's usage limit at
 * provisioning, adjustable per subscription for Enterprise). Consumption is the sum of reserve and
 * refund entries in the usage activity log for the current billing period, so the allowance
 * resets every period without a reset job.
 */
import { randomUUID } from "node:crypto";
import { and, desc, eq, gte, ilike, inArray, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import {
  niscClientSubscription,
  niscClientSubscriptionUsage,
  niscClientSubscriptionUsageActivityLog,
  niscProduct,
} from "@npanel/db/schema/products";
import { NISC_SEO_REPORTS_PRODUCT_ID } from "./seo-reports-billing";
import {
  billingPeriodStart,
  hasCreditsFor,
  parseUsageLimit,
  SEO_CREDIT_REFUND_ACTION,
  SEO_CREDIT_RESERVE_ACTION,
  SEO_DATA_CREDITS_USAGE_KIND,
} from "./seo-suite-entitlement-rules";

export * from "./seo-suite-entitlement-rules";

export type TeamSeoEntitlement = {
  subscriptionId: string;
  subscriptionDate: Date | null;
  usage: Map<string, { id: string; credits: string }>;
};

/** Active SEO subscription for the team, newest first, with its usage rows. */
export async function loadTeamSeoEntitlement(teamId: string): Promise<TeamSeoEntitlement | null> {
  const [sub] = await db
    .select({
      id: niscClientSubscription.id,
      subscriptionDate: niscClientSubscription.subscriptionDate,
    })
    .from(niscClientSubscription)
    .innerJoin(niscProduct, eq(niscProduct.id, niscClientSubscription.productId))
    .where(
      and(
        eq(niscClientSubscription.teamId, teamId),
        eq(niscClientSubscription.status, "ACTIVE"),
        or(eq(niscProduct.id, NISC_SEO_REPORTS_PRODUCT_ID), ilike(niscProduct.name, "%seo%")),
      ),
    )
    .orderBy(desc(niscClientSubscription.subscriptionDate))
    .limit(1);
  if (!sub) return null;

  const rows = await db
    .select({
      id: niscClientSubscriptionUsage.id,
      usageKind: niscClientSubscriptionUsage.usageKind,
      credits: niscClientSubscriptionUsage.credits,
    })
    .from(niscClientSubscriptionUsage)
    .where(eq(niscClientSubscriptionUsage.subscriptionId, sub.id));

  return {
    subscriptionId: sub.id,
    subscriptionDate: sub.subscriptionDate,
    usage: new Map(rows.map((r) => [r.usageKind, { id: r.id, credits: r.credits }])),
  };
}

/** SEO data credits used in the current billing period (reserves minus refunds). */
export async function getSeoDataCreditsUsage(entitlement: TeamSeoEntitlement): Promise<{
  limit: number | null;
  used: number;
  periodStart: Date;
}> {
  const periodStart = billingPeriodStart(entitlement.subscriptionDate, new Date());
  const usageRow = entitlement.usage.get(SEO_DATA_CREDITS_USAGE_KIND);
  if (!usageRow) return { limit: 0, used: 0, periodStart };
  const [{ used } = { used: "0" }] = await db
    .select({
      used: sql<string>`coalesce(sum((${niscClientSubscriptionUsageActivityLog.metadata}->>'amount')::numeric), 0)`,
    })
    .from(niscClientSubscriptionUsageActivityLog)
    .where(
      and(
        eq(niscClientSubscriptionUsageActivityLog.subscriptionUsageId, usageRow.id),
        inArray(niscClientSubscriptionUsageActivityLog.action, [
          SEO_CREDIT_RESERVE_ACTION,
          SEO_CREDIT_REFUND_ACTION,
        ]),
        gte(niscClientSubscriptionUsageActivityLog.createdAt, periodStart),
      ),
    );
  return { limit: parseUsageLimit(usageRow.credits), used: Math.max(0, Number(used)), periodStart };
}

export type SeoCreditReservation = { subscriptionUsageId: string; amount: number; action: string };

export class SeoCreditsError extends Error {}

/**
 * Atomically reserves credits for a paid lookup. The usage row is locked for the duration of the
 * check so concurrent lookups cannot overspend the allowance.
 */
export async function reserveSeoDataCredits(params: {
  entitlement: TeamSeoEntitlement;
  userId: string;
  procedure: string;
  cost: number;
  projectId: string;
}): Promise<SeoCreditReservation> {
  const usageRow = params.entitlement.usage.get(SEO_DATA_CREDITS_USAGE_KIND);
  if (!usageRow) {
    throw new SeoCreditsError("Your Ovnia Discover plan does not include customer-run data lookups.");
  }
  const periodStart = billingPeriodStart(params.entitlement.subscriptionDate, new Date());

  return db.transaction(async (tx) => {
    const [locked] = await tx
      .select({ credits: niscClientSubscriptionUsage.credits })
      .from(niscClientSubscriptionUsage)
      .where(eq(niscClientSubscriptionUsage.id, usageRow.id))
      .for("update");
    const limit = parseUsageLimit(locked?.credits);

    const [{ used } = { used: "0" }] = await tx
      .select({
        used: sql<string>`coalesce(sum((${niscClientSubscriptionUsageActivityLog.metadata}->>'amount')::numeric), 0)`,
      })
      .from(niscClientSubscriptionUsageActivityLog)
      .where(
        and(
          eq(niscClientSubscriptionUsageActivityLog.subscriptionUsageId, usageRow.id),
          inArray(niscClientSubscriptionUsageActivityLog.action, [
            SEO_CREDIT_RESERVE_ACTION,
            SEO_CREDIT_REFUND_ACTION,
          ]),
          gte(niscClientSubscriptionUsageActivityLog.createdAt, periodStart),
        ),
      );

    if (!hasCreditsFor(limit, Number(used), params.cost)) {
      throw new SeoCreditsError(
        "You have used this month's SEO data credits. They renew with your next billing period.",
      );
    }

    await tx.insert(niscClientSubscriptionUsageActivityLog).values({
      id: randomUUID(),
      subscriptionUsageId: usageRow.id,
      userId: params.userId,
      action: SEO_CREDIT_RESERVE_ACTION,
      description: `${params.cost} SEO data credit(s) for ${params.procedure}`,
      metadata: {
        amount: String(params.cost),
        procedure: params.procedure,
        projectId: params.projectId,
        periodStart: periodStart.toISOString(),
      },
      createdAt: new Date(),
    });

    return { subscriptionUsageId: usageRow.id, amount: params.cost, action: params.procedure };
  });
}

/** Returns reserved credits when the lookup failed, so customers only pay for completed work. */
export async function refundSeoDataCredits(
  reservation: SeoCreditReservation,
  userId: string,
  reason: string,
): Promise<void> {
  await db.insert(niscClientSubscriptionUsageActivityLog).values({
    id: randomUUID(),
    subscriptionUsageId: reservation.subscriptionUsageId,
    userId,
    action: SEO_CREDIT_REFUND_ACTION,
    description: `Refunded ${reservation.amount} SEO data credit(s) for ${reservation.action}`,
    metadata: { amount: String(-reservation.amount), procedure: reservation.action, reason },
    createdAt: new Date(),
  });
}
