import { type BusinessProfileData, type BusinessProfileInput } from "./business-profile-rules";
export declare class BusinessProfileConflictError extends Error {
    readonly currentVersion: number;
    constructor(currentVersion: number);
}
export declare function getBusinessProfile(teamId: string): Promise<BusinessProfileData & {
    updatedAt: Date | null;
    updatedById: string | null;
}>;
/** Prompt-ready business context for Zepo, SEO and Outreach. Read-only. */
export declare function getBusinessContext(teamId: string): Promise<{
    version: number;
    text: string;
}>;
/**
 * Saves a change made by a person. `expectedVersion` is the version the editor loaded (0 when no
 * profile existed); a stale version is refused instead of overwriting someone else's edit.
 * Fields left undefined keep their current value.
 */
export declare function updateBusinessProfile(params: {
    teamId: string;
    actorId: string;
    expectedVersion: number;
    input: BusinessProfileInput;
}): Promise<BusinessProfileData>;
export declare function listBusinessProfileEvents(teamId: string, limit?: number): Promise<{
    id: string;
    actorId: string | null;
    version: number;
    before: unknown;
    after: unknown;
    createdAt: Date;
}[]>;
