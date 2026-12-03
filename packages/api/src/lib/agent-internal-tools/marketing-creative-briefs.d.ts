export type SubmitCreativeBriefArgs = {
    name: string;
    background: string;
    objectives: string;
    requirements: string;
    comments?: string | null;
    style?: string | null;
    copy?: string | null;
    mandatoryElements?: string | null;
    designPreference?: string | null;
    timelineStartDate?: string | null;
    timelineEndDate?: string | null;
    userId: string;
    userRole: string | null | undefined;
    teamId: string | null;
};
export declare function agentSubmitCreativeBrief(args: SubmitCreativeBriefArgs): Promise<{
    _tool: string;
    ok: boolean;
    briefId: `${string}-${string}-${string}-${string}-${string}`;
    name: string;
    status: string;
    message: string;
}>;
