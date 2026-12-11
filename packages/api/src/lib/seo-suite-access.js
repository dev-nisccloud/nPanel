export const SEO_SUITE_AGENCY_ROLES = ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"];
export function isSeoSuiteAgencyRole(role) {
    return SEO_SUITE_AGENCY_ROLES.includes(role);
}
/**
 * Agency staff can open any project. Customers can only open projects that are
 * attached to a team they belong to; projects without a team are staff-only.
 */
export function canAccessSeoSuiteProject(actor, project) {
    if (isSeoSuiteAgencyRole(actor.role))
        return true;
    if (!project.teamId)
        return false;
    return actor.teamIds.includes(project.teamId);
}
