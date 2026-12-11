/**
 * One-off backfill: gives existing active SEO subscriptions the SEO Suite usage limits of their
 * closest current plan (websites, tracked keywords, monthly SEO data credits).
 *
 *   Retired Starter            -> Search Essentials limits
 *   Retired Growth / Pro       -> Search Growth limits
 *   Search Essentials / Growth -> their own limits (if provisioned before these usage kinds existed)
 *   Enterprise / unknown plan  -> skipped; staff set limits per subscription
 *
 * Only inserts usage rows that are missing; never changes an existing row. Dry run by default.
 * Run after seed-seo-reports-product.ts so the current plans carry the limits:
 *
 *   bun run src/scripts/backfill-seo-suite-usage.ts                       # dry run
 *   bun run src/scripts/backfill-seo-suite-usage.ts --apply --performed-by=<staffUserId>
 */
import { randomUUID } from "node:crypto";
import { and, eq, inArray, isNull } from "@npanel/db";
import { db } from "@npanel/db";
import {
	niscClientSubscription,
	niscClientSubscriptionUsage,
	niscClientSubscriptionUsageActivityLog,
	niscProductPlanUsage,
} from "@npanel/db/schema/products";
import {
	NISC_SEO_REPORTS_LEGACY_PLAN_IDS,
	NISC_SEO_REPORTS_PLAN_IDS,
	NISC_SEO_REPORTS_PRODUCT_ID,
} from "@npanel/api/lib/seo-reports-billing";
import {
	SEO_DATA_CREDITS_USAGE_KIND,
	SEO_SUITE_WEBSITES_USAGE_KIND,
	SEO_TRACKED_KEYWORDS_USAGE_KIND,
} from "@npanel/api/lib/seo-suite-entitlement-rules";

const SUITE_USAGE_KINDS = [
	SEO_SUITE_WEBSITES_USAGE_KIND,
	SEO_TRACKED_KEYWORDS_USAGE_KIND,
	SEO_DATA_CREDITS_USAGE_KIND,
] as const;

const SOURCE_PLAN_FOR: Record<string, string> = {
	[NISC_SEO_REPORTS_LEGACY_PLAN_IDS.starter]: NISC_SEO_REPORTS_PLAN_IDS.essentials,
	[NISC_SEO_REPORTS_LEGACY_PLAN_IDS.growth]: NISC_SEO_REPORTS_PLAN_IDS.growth,
	[NISC_SEO_REPORTS_LEGACY_PLAN_IDS.pro]: NISC_SEO_REPORTS_PLAN_IDS.growth,
	[NISC_SEO_REPORTS_PLAN_IDS.essentials]: NISC_SEO_REPORTS_PLAN_IDS.essentials,
	[NISC_SEO_REPORTS_PLAN_IDS.growth]: NISC_SEO_REPORTS_PLAN_IDS.growth,
};

function argValue(name: string): string | undefined {
	const prefix = `--${name}=`;
	return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

async function main() {
	const apply = process.argv.includes("--apply");
	const performedBy = argValue("performed-by");
	if (apply && !performedBy) {
		throw new Error("--apply needs --performed-by=<staffUserId> for the usage activity log.");
	}
	console.log(apply ? "Applying SEO Suite usage backfill…" : "Dry run (no changes). Add --apply to write.");

	const sourcePlanIds = [...new Set(Object.values(SOURCE_PLAN_FOR))];
	const planLimits = await db
		.select({
			productPlanId: niscProductPlanUsage.productPlanId,
			usageKind: niscProductPlanUsage.usageKind,
			limitValue: niscProductPlanUsage.limitValue,
		})
		.from(niscProductPlanUsage)
		.where(
			and(
				eq(niscProductPlanUsage.productId, NISC_SEO_REPORTS_PRODUCT_ID),
				inArray(niscProductPlanUsage.productPlanId, sourcePlanIds),
				inArray(niscProductPlanUsage.usageKind, [...SUITE_USAGE_KINDS]),
				isNull(niscProductPlanUsage.teamId),
				isNull(niscProductPlanUsage.userId),
			),
		);
	const limitsByPlan = new Map<string, Map<string, string>>();
	for (const row of planLimits) {
		const byKind = limitsByPlan.get(row.productPlanId) ?? new Map<string, string>();
		byKind.set(row.usageKind, row.limitValue);
		limitsByPlan.set(row.productPlanId, byKind);
	}
	for (const planId of sourcePlanIds) {
		if (!limitsByPlan.get(planId)?.size) {
			throw new Error(`Plan ${planId} has no SEO Suite limits. Run seed-seo-reports-product.ts first.`);
		}
	}

	const subscriptions = await db
		.select({
			id: niscClientSubscription.id,
			teamId: niscClientSubscription.teamId,
			productPlanId: niscClientSubscription.productPlanId,
		})
		.from(niscClientSubscription)
		.where(
			and(
				eq(niscClientSubscription.productId, NISC_SEO_REPORTS_PRODUCT_ID),
				eq(niscClientSubscription.status, "ACTIVE"),
			),
		);

	let inserted = 0;
	let skipped = 0;
	for (const sub of subscriptions) {
		const sourcePlan = sub.productPlanId ? SOURCE_PLAN_FOR[sub.productPlanId] : undefined;
		if (!sourcePlan) {
			skipped += 1;
			console.log(`  ⊘ ${sub.id} (plan ${sub.productPlanId ?? "none"}): set limits per subscription`);
			continue;
		}
		const existing = await db
			.select({ usageKind: niscClientSubscriptionUsage.usageKind })
			.from(niscClientSubscriptionUsage)
			.where(eq(niscClientSubscriptionUsage.subscriptionId, sub.id));
		const existingKinds = new Set(existing.map((row) => row.usageKind));

		for (const [usageKind, limitValue] of limitsByPlan.get(sourcePlan) ?? []) {
			if (existingKinds.has(usageKind)) continue;
			console.log(`  + ${sub.id} (team ${sub.teamId ?? "none"}): ${usageKind} = ${limitValue} from ${sourcePlan}`);
			inserted += 1;
			if (!apply) continue;

			const usageId = randomUUID();
			const now = new Date();
			await db.transaction(async (tx) => {
				await tx.insert(niscClientSubscriptionUsage).values({
					id: usageId,
					subscriptionId: sub.id,
					usageKind,
					credits: limitValue,
					createdAt: now,
					updatedAt: now,
				});
				await tx.insert(niscClientSubscriptionUsageActivityLog).values({
					id: randomUUID(),
					subscriptionUsageId: usageId,
					userId: performedBy!,
					action: "BACKFILL",
					description: `SEO Suite limit backfilled from ${sourcePlan}`,
					metadata: { usageKind, limitValue, sourcePlan, originalPlan: sub.productPlanId },
					createdAt: now,
				});
			});
		}
	}

	console.log(
		`${apply ? "Inserted" : "Would insert"} ${inserted} usage row(s) across ${subscriptions.length} active subscription(s); ${skipped} skipped.`,
	);
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
