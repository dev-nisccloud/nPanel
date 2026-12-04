import { TRPCError } from "@trpc/server";
import { eq } from "@npanel/db";
import { db } from "@npanel/db";
import { team as teamTable } from "@npanel/db/schema/teams";
import { AiActionError, proposeCampaignSend } from "./ai-action-service";
import { assertTeamPermission } from "./team-permissions/assert";
/**
 * Zepo can only propose registry actions. It acts with the signed-in user's own permissions and
 * team, the proposal waits for a person to approve and start it, and Zepo has no tool to approve,
 * run or change policy.
 */
export async function zepoProposeCampaignSend(params) {
    if (!params.teamId) {
        return { error: "Open Zepo inside an organization to request a campaign send." };
    }
    try {
        await assertTeamPermission({
            teamId: params.teamId,
            userId: params.userId,
            userRole: params.userRole ?? undefined,
            key: "email_marketing.campaigns",
            access: "write",
        });
        const row = await proposeCampaignSend({
            teamId: params.teamId,
            campaignId: params.campaignId,
            actor: { kind: "user", userId: params.userId },
            requestedVia: "zepo",
        });
        const team = await db.query.team.findFirst({
            where: eq(teamTable.id, params.teamId),
            columns: { slug: true },
        });
        return {
            _tool: "propose_campaign_send",
            actionId: row.id,
            status: row.status,
            title: row.title,
            recipients: row.estimatedUnits,
            expiresAt: row.expiresAt,
            approvalsPath: team ? `/${team.slug}/ai-actions` : null,
            sent: false,
            next: "Nothing has been sent. A person must approve this request on the Approvals page and then choose Send now or the scheduled time.",
        };
    }
    catch (e) {
        if (e instanceof AiActionError || e instanceof TRPCError)
            return { error: e.message };
        throw e;
    }
}
