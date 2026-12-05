/**
 * Zepo can only propose registry actions. It acts with the signed-in user's own permissions and
 * team, the proposal waits for a person to approve and start it, and Zepo has no tool to approve,
 * run or change policy.
 */
export declare function zepoProposeCampaignSend(params: {
    userId: string;
    userRole: string | null | undefined;
    teamId: string | null;
    campaignId: string;
}): Promise<{
    error: string;
    _tool?: undefined;
    actionId?: undefined;
    status?: undefined;
    title?: undefined;
    recipients?: undefined;
    expiresAt?: undefined;
    approvalsPath?: undefined;
    sent?: undefined;
    next?: undefined;
} | {
    _tool: string;
    actionId: string;
    status: string;
    title: string;
    recipients: number;
    expiresAt: Date | null;
    approvalsPath: string | null;
    sent: boolean;
    next: string;
    error?: undefined;
}>;
