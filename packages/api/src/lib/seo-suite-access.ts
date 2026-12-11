export const SEO_SUITE_AGENCY_ROLES = ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"] as const;

export type SeoSuiteActor = {
  id: string;
  role: string;
  /** Teams the actor belongs to. Only consulted for non-agency actors. */
  teamIds: readonly string[];
};

export function isSeoSuiteAgencyRole(role: string): boolean {
  return (SEO_SUITE_AGENCY_ROLES as readonly string[]).includes(role);
}

/**
 * Agency staff can open any project. Customers can only open projects that are
 * attached to a team they belong to; projects without a team are staff-only.
 */
export function canAccessSeoSuiteProject(
  actor: SeoSuiteActor,
  project: { teamId: string | null },
): boolean {
  if (isSeoSuiteAgencyRole(actor.role)) return true;
  if (!project.teamId) return false;
  return actor.teamIds.includes(project.teamId);
}
