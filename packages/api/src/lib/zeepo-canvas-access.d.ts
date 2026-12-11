/**
 * Same rule as opening a canvas: HQ staff, the person who created it, or a member
 * of the team it belongs to. Anyone else gets "not found", including when the id is real.
 */
export declare function assertCanReadZeepoProject(params: {
    projectId: string;
    userId: string;
    role: string | null | undefined;
}): Promise<{
    id: string;
    teamId: string | null;
}>;
export declare function assertCanReadZeepoGeneration(params: {
    generationId: string;
    userId: string;
    role: string | null | undefined;
}): Promise<{
    id: string;
    projectId: string;
}>;
