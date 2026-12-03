export declare const TEAM_PERMISSION_ACCESS: readonly ["none", "read", "write"];
export type TeamPermissionAccess = (typeof TEAM_PERMISSION_ACCESS)[number];
export type TeamPermissionGrantedAccess = Exclude<TeamPermissionAccess, "none">;
export type TeamPermissionModuleId = "domains" | "hosting" | "emails" | "wordpress" | "servers.vps" | "servers.vds" | "servers.dedicated" | "email_marketing" | "seo" | "creatives" | "gen_ai" | "billing" | "team_settings" | "marketplace" | "social_ads" | "storage";
export type TeamPermissionEntry = {
    key: string;
    module: TeamPermissionModuleId;
    moduleLabel: string;
    label: string;
    description: string;
};
export declare const TEAM_PERMISSION_CATALOG: readonly TeamPermissionEntry[];
export type TeamPermissionKey = (typeof TEAM_PERMISSION_CATALOG)[number]["key"];
export declare const TEAM_PERMISSION_KEYS: [TeamPermissionKey, ...TeamPermissionKey[]];
export declare const TEAM_PERMISSION_KEY_SET: Set<string>;
export declare const TEAM_PERMISSION_MODULES: {
    id: TeamPermissionModuleId;
    label: string;
    keys: TeamPermissionKey[];
}[];
export declare function isTeamPermissionKey(value: string): value is TeamPermissionKey;
export declare function accessSatisfies(granted: TeamPermissionAccess | undefined, required: TeamPermissionGrantedAccess): boolean;
export declare function allWritePermissions(): Record<TeamPermissionKey, TeamPermissionGrantedAccess>;
