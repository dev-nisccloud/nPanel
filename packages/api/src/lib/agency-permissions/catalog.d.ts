export declare const AGENCY_PERMISSION_ACCESS: readonly ["none", "read", "write"];
export type AgencyPermissionAccess = (typeof AGENCY_PERMISSION_ACCESS)[number];
export type AgencyPermissionGrantedAccess = Exclude<AgencyPermissionAccess, "none">;
export type AgencyPermissionModuleId = "dashboard" | "domains" | "hosting" | "wordpress" | "servers.vps" | "servers.vds" | "servers.dedicated" | "backup" | "storage" | "social" | "social_linkedin" | "social_instagram" | "social_google" | "email_marketing" | "seo" | "creatives" | "gen_ai" | "clients" | "crm" | "hr" | "billing" | "payments" | "etims" | "reports" | "support" | "products" | "operations" | "agency_admin";
export type AgencyPermissionEntry = {
    key: string;
    module: AgencyPermissionModuleId;
    moduleLabel: string;
    label: string;
    description: string;
};
export declare const AGENCY_PERMISSION_CATALOG: readonly AgencyPermissionEntry[];
export type AgencyPermissionKey = (typeof AGENCY_PERMISSION_CATALOG)[number]["key"];
export declare const AGENCY_PERMISSION_KEYS: [AgencyPermissionKey, ...AgencyPermissionKey[]];
export declare const AGENCY_PERMISSION_KEY_SET: Set<string>;
export declare const AGENCY_PERMISSION_MODULES: {
    id: AgencyPermissionModuleId;
    label: string;
    keys: AgencyPermissionKey[];
}[];
export declare function isAgencyPermissionKey(value: string): value is AgencyPermissionKey;
export declare function agencyPermissionLabel(key: string): string;
export declare function agencyAccessSatisfies(granted: AgencyPermissionAccess | string | undefined, required: AgencyPermissionGrantedAccess): boolean;
export declare function agencyModuleAccessSatisfies(permissions: Partial<Record<string, string>>, modulePrefix: string, required: AgencyPermissionGrantedAccess): boolean;
export declare function allAgencyWritePermissions(): Record<AgencyPermissionKey, AgencyPermissionGrantedAccess>;
export declare function keysForModule(moduleId: AgencyPermissionModuleId): AgencyPermissionKey[];
