export declare const SEO_SUITE_AGENCY_ROLES: readonly ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"];
export type SeoSuiteActor = {
    id: string;
    role: string;
    /** Teams the actor belongs to. Only consulted for non-agency actors. */
    teamIds: readonly string[];
};
export declare function isSeoSuiteAgencyRole(role: string): boolean;
/**
 * Agency staff can open any project. Customers can only open projects that are
 * attached to a team they belong to; projects without a team are staff-only.
 */
export declare function canAccessSeoSuiteProject(actor: SeoSuiteActor, project: {
    teamId: string | null;
}): boolean;
