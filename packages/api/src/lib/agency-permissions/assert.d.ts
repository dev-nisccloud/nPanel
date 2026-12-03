import { type AgencyPermissionGrantedAccess, type AgencyPermissionKey } from "./catalog";
import { type AgencyRequirement } from "./procedure-rules";
export type AgencyPermissionMap = Partial<Record<AgencyPermissionKey, AgencyPermissionGrantedAccess>>;
export type AgencyAccessContext = {
    userId: string;
    userEmail: string | null;
    userRole: string;
    agencyRoleId: string | null;
    agencyRoleName: string | null;
    /** Super admins and agency users with no custom role keep full access. */
    unrestricted: boolean;
    permissions: AgencyPermissionMap;
};
type StoredPermission = {
    key: string;
    access: string | null;
};
export declare function invalidateAgencyAccessCache(userId?: string): void;
export declare function grantsFromStoredRole(permissions: StoredPermission[]): AgencyPermissionMap;
export declare function requirementSatisfied(permissions: AgencyPermissionMap, requirement: AgencyRequirement, access: AgencyPermissionGrantedAccess): boolean;
export declare function loadAgencyAccess(userId: string): Promise<AgencyAccessContext | null>;
export declare function assertAgencyProcedureAccess(params: {
    userId: string;
    userRole: string | null | undefined;
    path: string;
    type: "query" | "mutation" | "subscription";
    ipAddress?: string | null;
    input?: unknown;
}): Promise<void>;
export {};
