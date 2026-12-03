import { type TeamPermissionGrantedAccess, type TeamPermissionKey } from "./catalog";
export declare const AGENCY_USER_ROLES: readonly ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"];
export declare function isAgencyUserRole(role: string | null | undefined): boolean;
export type TeamPermissionMap = Partial<Record<TeamPermissionKey, TeamPermissionGrantedAccess>>;
export type TeamPermissionContext = {
    teamId: string;
    memberId: string;
    role: string;
    isOwner: boolean;
    permissions: TeamPermissionMap;
};
export declare function loadTeamPermissionContext(params: {
    teamId: string;
    userId: string;
}): Promise<TeamPermissionContext | null>;
export declare function contextHasPermission(ctx: TeamPermissionContext, key: TeamPermissionKey, access: TeamPermissionGrantedAccess): boolean;
export declare function contextHasModulePermission(ctx: TeamPermissionContext, modulePrefix: string, access: TeamPermissionGrantedAccess): boolean;
export declare function assertTeamPermission(params: {
    teamId: string;
    userId: string;
    userRole: string | null | undefined;
    key: TeamPermissionKey;
    access: TeamPermissionGrantedAccess;
}): Promise<TeamPermissionContext>;
export declare function assertTeamModulePermission(params: {
    teamId: string;
    userId: string;
    userRole: string | null | undefined;
    module: string;
    access: TeamPermissionGrantedAccess;
}): Promise<TeamPermissionContext>;
export declare function assertAnyTeamPermission(params: {
    teamId: string;
    userId: string;
    userRole: string | null | undefined;
    keys: TeamPermissionKey[];
    access: TeamPermissionGrantedAccess;
}): Promise<TeamPermissionContext>;
export declare function assertAnyTeamModulePermission(params: {
    teamId: string;
    userId: string;
    userRole: string | null | undefined;
    modules: string[];
    access: TeamPermissionGrantedAccess;
}): Promise<TeamPermissionContext>;
