export declare function recordAgencyPermissionDenial(entry: {
    userId: string;
    userEmail: string | null;
    agencyRoleId: string | null;
    agencyRoleName: string | null;
    procedurePath: string;
    procedureType: string;
    permissionKey: string;
    requiredAccess: string;
    grantedAccess: string | null;
    ipAddress: string | null;
    input: unknown;
}): Promise<void>;
