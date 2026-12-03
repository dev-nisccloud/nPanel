const AGENCY_ROLES = new Set(["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"]);
export function isAgencyRole(role) {
    return AGENCY_ROLES.has(role ?? "");
}
export function sessionIsAgency(user) {
    return isAgencyRole(user.role);
}
