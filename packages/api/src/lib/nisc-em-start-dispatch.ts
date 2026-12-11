import { and, eq, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { niscEmCampaign } from "@npanel/db/schema";
import {
  allowanceEnforcementMode,
  checkRecipientCap,
  checkSendingAllowance,
  decideCampaignSend,
  type SendChannel,
} from "./ai-action-rules";
import {
  assertSenderVerified,
  computeCampaignScope,
  countPendingRecipients,
  getSendingAllowance,
  loadActionPolicy,
  OUTREACH_SEND_ACTION,
  SendBlockedError,
} from "./outreach-send-guard";
import { enqueueNiscEmDispatch } from "./qstash/nisc-em-dispatch";

export type StartDispatchResult = {
  ok: true;
  status: string;
  /** False when the campaign had already been started; nothing new was enqueued. */
  started: boolean;
  qstashMessageId?: string;
  /** Subscription or allowance problems that did not block the send (warn mode only). */
  warnings?: Array<{ code: string; message: string }>;
};

/**
 * The one place a campaign moves from DRAFT/SCHEDULED to sending. Every path (manual Send,
 * approved "Send now", API keys) comes through here.
 *
 * Inside one transaction it takes a per-team lock (so concurrent sends cannot overspend the
 * allowance), locks the campaign row, applies the organisation policy, sender, allowance and
 * recipient checks, and claims the campaign with a conditional update. A second call for the
 * same campaign returns its current status without enqueuing again. If the queue rejects the
 * job, the campaign returns to its previous status.
 */
export async function startNiscCampaignDispatch(params: {
  campaignId: string;
  immediate: boolean;
  channel: SendChannel;
  /** Required for channel "approved_action": the scope hash that was approved. */
  approvedScopeHash?: string | null;
}): Promise<StartDispatchResult> {
  const claim = await db.transaction(async (tx) => {
    const [head] = await tx
      .select({ teamId: niscEmCampaign.teamId })
      .from(niscEmCampaign)
      .where(eq(niscEmCampaign.id, params.campaignId))
      .limit(1);
    if (!head) throw new SendBlockedError("CAMPAIGN_NOT_FOUND", "Campaign not found.");
    if (head.teamId) {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`nisc_em_send:${head.teamId}`}))`);
    }

    const locked = await tx.execute<{
      id: string;
      team_id: string | null;
      status: string;
      scheduled_at: Date | null;
      sent_at: Date | null;
      domain_id: string | null;
      from_email: string;
    }>(sql`
      select id, team_id, status, scheduled_at, sent_at, domain_id, from_email
        from nisc_em_campaign where id = ${params.campaignId} for update
    `);
    const campaign = (locked as unknown as { rows: any[] }).rows[0];
    if (!campaign) throw new SendBlockedError("CAMPAIGN_NOT_FOUND", "Campaign not found.");

    const now = new Date();
    const scheduledAt = campaign.scheduled_at ? new Date(campaign.scheduled_at) : null;
    const shouldSchedule = Boolean(!params.immediate && scheduledAt && scheduledAt > now);
    const nextStatus = shouldSchedule ? "SCHEDULED" : "SENDING";
    // A SCHEDULED campaign is created without a queued job; Send enqueues the timed job.
    // Extra timed jobs are harmless because the worker claims each recipient row once.
    const startable = campaign.status === "DRAFT" || campaign.status === "SCHEDULED";
    if (!startable) {
      return { started: false as const, status: campaign.status as string };
    }

    const policy = await loadActionPolicy(campaign.team_id, OUTREACH_SEND_ACTION, tx);
    const decision = decideCampaignSend({ mode: policy.mode, channel: params.channel });
    if (!decision.allowed) throw new SendBlockedError(decision.code, decision.message);

    if (params.channel === "approved_action") {
      const current = await computeCampaignScope(campaign.id, tx);
      if (!current || !params.approvedScopeHash || current.hash !== params.approvedScopeHash) {
        throw new SendBlockedError(
          "SCOPE_CHANGED",
          "The campaign changed after it was approved. Request approval again.",
        );
      }
    }

    await assertSenderVerified(
      { teamId: campaign.team_id, domainId: campaign.domain_id, fromEmail: campaign.from_email },
      tx,
    );

    const pending = await countPendingRecipients(campaign.id, tx);
    if (pending === 0) {
      throw new SendBlockedError("NO_RECIPIENTS", "This campaign has no recipients left to send to.");
    }
    const cap = checkRecipientCap(pending, policy.maxRecipientsPerAction);
    if (!cap.allowed) throw new SendBlockedError(cap.code, cap.message);

    const warnings: Array<{ code: string; message: string }> = [];
    if (campaign.team_id) {
      const enforcement = allowanceEnforcementMode(process.env.NISC_EM_ALLOWANCE_ENFORCEMENT);
      const allowance = await getSendingAllowance(campaign.team_id, campaign.id, tx);
      const problems: Array<{ code: string; message: string }> = [];
      if (!allowance.subscriptionActive) {
        problems.push({
          code: "SUBSCRIPTION_INACTIVE",
          message: "This organization does not have an active Email Marketing subscription.",
        });
      } else {
        const allowed = checkSendingAllowance({
          limit: allowance.limit,
          used: allowance.used,
          inFlight: allowance.inFlight,
          requested: pending,
        });
        if (!allowed.allowed) problems.push({ code: allowed.code, message: allowed.message });
      }
      if (problems.length && enforcement === "enforce") {
        throw new SendBlockedError(problems[0]!.code, problems[0]!.message);
      }
      for (const p of problems) {
        console.warn("[nisc-em] allowance warning (not enforced)", {
          campaignId: campaign.id,
          teamId: campaign.team_id,
          code: p.code,
          requested: pending,
          limit: allowance.limit,
          used: allowance.used,
          inFlight: allowance.inFlight,
        });
        warnings.push(p);
      }
    }

    const updated = await tx
      .update(niscEmCampaign)
      .set({
        status: nextStatus,
        updatedAt: now,
        sentAt: shouldSchedule ? null : campaign.sent_at ?? null,
      })
      .where(and(eq(niscEmCampaign.id, campaign.id), eq(niscEmCampaign.status, campaign.status)))
      .returning({ id: niscEmCampaign.id });
    if (updated.length === 0) {
      return { started: false as const, status: campaign.status as string };
    }
    return {
      started: true as const,
      status: nextStatus,
      previousStatus: campaign.status as string,
      scheduledFor: shouldSchedule ? scheduledAt : null,
      warnings,
    };
  });

  if (!claim.started) return { ok: true, status: claim.status, started: false };

  try {
    const dispatchResult = await enqueueNiscEmDispatch(params.campaignId, claim.scheduledFor);
    return {
      ok: true,
      status: claim.status,
      started: true,
      qstashMessageId: dispatchResult.messageId,
      ...(claim.warnings.length ? { warnings: claim.warnings } : {}),
    };
  } catch (err) {
    await db
      .update(niscEmCampaign)
      .set({ status: claim.previousStatus, updatedAt: new Date() })
      .where(and(eq(niscEmCampaign.id, params.campaignId), eq(niscEmCampaign.status, claim.status)));
    throw err;
  }
}
