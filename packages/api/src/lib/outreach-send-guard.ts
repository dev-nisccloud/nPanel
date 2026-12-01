/**
 * Checks shared by every path that can start an email campaign: the Send button, an approved
 * request's "Send now", the scheduled worker and API-key calls. Each path calls
 * startNiscCampaignDispatch (or authorizeDispatchRun in the worker), which calls these.
 */
import { and, desc, eq, inArray, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { aiAction, aiActionPolicy, niscEmCampaign, niscEmDomain } from "@npanel/db/schema";
import {
  niscClientSubscription,
  niscClientSubscriptionUsage,
  niscProductPlanUsage,
} from "@npanel/db/schema/products";
import {
  AI_ACTION_IN_FLIGHT_STATUSES,
  contentDigest,
  parsePolicyMode,
  scopeHash,
  type AiPolicyMode,
  type CampaignSendScope,
} from "./ai-action-rules";
import {
  getNiscEmailMarketingProductIds,
  NISC_EM_EMAILS_MONTHLY_USAGE_KIND,
  NISC_EM_LINKABLE_SUBSCRIPTION_STATUSES,
} from "./nisc-email-marketing-billing";
import { billingPeriodStart, parseUsageLimit } from "./seo-suite-entitlement-rules";

export const OUTREACH_SEND_ACTION = "outreach.campaign.send";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type DbExecutor = typeof db | Tx;

/** Statuses that count as mail handed to SES for allowance purposes. */
const ACCEPTED_EMAIL_STATUSES = ["SENT", "DELIVERED", "OPENED", "CLICKED", "BOUNCED", "COMPLAINED", "UNCERTAIN"];

export class SendBlockedError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "SendBlockedError";
  }
}

export type ActionPolicy = {
  mode: AiPolicyMode;
  maxPerDay: number | null;
  maxRecipientsPerAction: number | null;
  approvalTtlHours: number | null;
  stored: boolean;
};

export async function loadActionPolicy(
  teamId: string | null,
  actionType: string,
  executor: DbExecutor = db,
): Promise<ActionPolicy> {
  if (!teamId) {
    return { mode: "manual", maxPerDay: null, maxRecipientsPerAction: null, approvalTtlHours: null, stored: false };
  }
  const [row] = await executor
    .select({
      mode: aiActionPolicy.mode,
      maxPerDay: aiActionPolicy.maxPerDay,
      maxRecipientsPerAction: aiActionPolicy.maxRecipientsPerAction,
      approvalTtlHours: aiActionPolicy.approvalTtlHours,
    })
    .from(aiActionPolicy)
    .where(and(eq(aiActionPolicy.teamId, teamId), eq(aiActionPolicy.actionType, actionType)))
    .limit(1);
  return {
    mode: parsePolicyMode(row?.mode),
    maxPerDay: row?.maxPerDay ?? null,
    maxRecipientsPerAction: row?.maxRecipientsPerAction ?? null,
    approvalTtlHours: row?.approvalTtlHours ?? null,
    stored: Boolean(row),
  };
}

/** Everything an approver agrees to, read from the database as it is now. */
export async function computeCampaignScope(
  campaignId: string,
  executor: DbExecutor = db,
): Promise<{ scope: CampaignSendScope; hash: string } | null> {
  const [campaign] = await executor
    .select({
      id: niscEmCampaign.id,
      teamId: niscEmCampaign.teamId,
      subject: niscEmCampaign.subject,
      fromEmail: niscEmCampaign.fromEmail,
      fromName: niscEmCampaign.fromName,
      replyTo: niscEmCampaign.replyTo,
      domainId: niscEmCampaign.domainId,
      htmlContent: niscEmCampaign.htmlContent,
      textContent: niscEmCampaign.textContent,
      scheduledAt: niscEmCampaign.scheduledAt,
    })
    .from(niscEmCampaign)
    .where(eq(niscEmCampaign.id, campaignId))
    .limit(1);
  if (!campaign || !campaign.teamId) return null;

  const recipients = await executor.execute<{ n: number; digest: string | null }>(sql`
    select count(*)::int as n,
           md5(string_agg(lower(to_email), ',' order by lower(to_email))) as digest
      from nisc_em_email
     where campaign_id = ${campaignId}
  `);
  const r = (recipients as unknown as { rows: Array<{ n: number; digest: string | null }> }).rows[0];

  const scope: CampaignSendScope = {
    campaignId: campaign.id,
    teamId: campaign.teamId,
    subject: campaign.subject,
    fromEmail: campaign.fromEmail.toLowerCase(),
    fromName: campaign.fromName ?? null,
    replyTo: campaign.replyTo ?? null,
    domainId: campaign.domainId ?? null,
    contentDigest: contentDigest(campaign.htmlContent ?? null, campaign.textContent ?? null),
    scheduledAt: campaign.scheduledAt ? campaign.scheduledAt.toISOString() : null,
    recipientCount: Number(r?.n ?? 0),
    recipientsDigest: r?.digest ?? "",
  };
  return { scope, hash: scopeHash(scope) };
}

/** The From address must belong to a verified sending domain. */
export async function assertSenderVerified(
  campaign: { teamId: string | null; domainId: string | null; fromEmail: string },
  executor: DbExecutor = db,
): Promise<void> {
  const fromDomain = campaign.fromEmail.split("@")[1]?.trim().toLowerCase() ?? "";
  if (!fromDomain) {
    throw new SendBlockedError("SENDER_INVALID", "The From address is not a valid email address.");
  }
  const where = campaign.domainId
    ? eq(niscEmDomain.id, campaign.domainId)
    : and(
        sql`lower(${niscEmDomain.domainName}) = ${fromDomain}`,
        campaign.teamId ? or(eq(niscEmDomain.teamId, campaign.teamId), sql`${niscEmDomain.teamId} is null`) : undefined,
      );
  const [domain] = await executor
    .select({ status: niscEmDomain.status, domainName: niscEmDomain.domainName })
    .from(niscEmDomain)
    .where(where)
    .limit(1);
  if (!domain || domain.status !== "VERIFIED") {
    throw new SendBlockedError("SENDER_UNVERIFIED", `The sending domain ${fromDomain} is not verified.`);
  }
  if (domain.domainName.toLowerCase() !== fromDomain) {
    throw new SendBlockedError(
      "SENDER_DOMAIN_MISMATCH",
      `The From address must use the campaign's sending domain ${domain.domainName}.`,
    );
  }
}

export type SendingAllowance = {
  limit: number | null;
  used: number;
  inFlight: number;
  periodStart: Date;
  subscriptionActive: boolean;
};

/**
 * Monthly email allowance for a team. `used` counts mail handed to SES this billing period
 * (including uncertain rows); `inFlight` counts unsent rows on other campaigns that are sending or
 * scheduled. Failed, suppressed and cancelled rows are not charged.
 */
export async function getSendingAllowance(
  teamId: string,
  excludeCampaignId: string | null,
  executor: DbExecutor = db,
): Promise<SendingAllowance> {
  const now = new Date();
  const productIds = await getNiscEmailMarketingProductIds();
  const [sub] = productIds.length
    ? await executor
        .select({
          id: niscClientSubscription.id,
          productPlanId: niscClientSubscription.productPlanId,
          subscriptionDate: niscClientSubscription.subscriptionDate,
        })
        .from(niscClientSubscription)
        .where(
          and(
            eq(niscClientSubscription.teamId, teamId),
            inArray(niscClientSubscription.productId, productIds),
            inArray(niscClientSubscription.status, [...NISC_EM_LINKABLE_SUBSCRIPTION_STATUSES]),
          ),
        )
        .orderBy(desc(niscClientSubscription.subscriptionDate))
        .limit(1)
    : [];
  const periodStart = billingPeriodStart(sub?.subscriptionDate ?? null, now);
  if (!sub) return { limit: null, used: 0, inFlight: 0, periodStart, subscriptionActive: false };

  let limitText: string | null = null;
  const [subUsage] = await executor
    .select({ credits: niscClientSubscriptionUsage.credits })
    .from(niscClientSubscriptionUsage)
    .where(
      and(
        eq(niscClientSubscriptionUsage.subscriptionId, sub.id),
        eq(niscClientSubscriptionUsage.usageKind, NISC_EM_EMAILS_MONTHLY_USAGE_KIND),
      ),
    )
    .limit(1);
  limitText = subUsage?.credits ?? null;
  if (limitText == null && sub.productPlanId) {
    const [planUsage] = await executor
      .select({ limitValue: niscProductPlanUsage.limitValue })
      .from(niscProductPlanUsage)
      .where(
        and(
          eq(niscProductPlanUsage.productPlanId, sub.productPlanId),
          eq(niscProductPlanUsage.usageKind, NISC_EM_EMAILS_MONTHLY_USAGE_KIND),
        ),
      )
      .limit(1);
    limitText = planUsage?.limitValue ?? null;
  }
  const limit = limitText == null ? null : parseUsageLimit(limitText);

  const res = await executor.execute<{ used: number; in_flight: number }>(sql`
    select
      count(*) filter (
        where e.status in (${sql.join(ACCEPTED_EMAIL_STATUSES.map((s) => sql`${s}`), sql`, `)})
          and coalesce(e.sent_at, e.send_attempted_at, e.updated_at) >= ${periodStart}
      )::int as used,
      count(*) filter (
        where e.status in ('QUEUED', 'SENDING')
          and c.status in ('SENDING', 'SCHEDULED')
          and (${excludeCampaignId}::text is null or c.id <> ${excludeCampaignId})
      )::int as in_flight
    from nisc_em_email e
    join nisc_em_campaign c on c.id = e.campaign_id
    where c.team_id = ${teamId}
  `);
  const row = (res as unknown as { rows: Array<{ used: number; in_flight: number }> }).rows[0];
  return {
    limit,
    used: Number(row?.used ?? 0),
    inFlight: Number(row?.in_flight ?? 0),
    periodStart,
    subscriptionActive: true,
  };
}

/** Unsent recipient rows for a campaign: what starting it would consume. */
export async function countPendingRecipients(campaignId: string, executor: DbExecutor = db): Promise<number> {
  const res = await executor.execute<{ n: number }>(sql`
    select count(*)::int as n from nisc_em_email where campaign_id = ${campaignId} and status = 'QUEUED'
  `);
  return Number((res as unknown as { rows: Array<{ n: number }> }).rows[0]?.n ?? 0);
}

/** The approved request, if any, whose scope still matches the campaign. */
export async function findMatchingApproval(
  campaignId: string,
  currentHash: string,
  executor: DbExecutor = db,
): Promise<{ id: string; status: string } | null> {
  const [row] = await executor
    .select({ id: aiAction.id, status: aiAction.status, scopeHash: aiAction.scopeHash })
    .from(aiAction)
    .where(
      and(
        eq(aiAction.actionType, OUTREACH_SEND_ACTION),
        eq(aiAction.subjectType, "campaign"),
        eq(aiAction.subjectId, campaignId),
        inArray(aiAction.status, [...AI_ACTION_IN_FLIGHT_STATUSES]),
      ),
    )
    .limit(1);
  if (!row || row.scopeHash !== currentHash) return null;
  return { id: row.id, status: row.status };
}
