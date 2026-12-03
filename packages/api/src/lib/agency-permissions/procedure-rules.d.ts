import { type AgencyPermissionGrantedAccess, type AgencyPermissionKey, type AgencyPermissionModuleId } from "./catalog";
export type AgencyRequirement = {
    type: "allow";
} | {
    type: "key";
    key: AgencyPermissionKey;
} | {
    type: "module";
    module: AgencyPermissionModuleId;
} | {
    type: "anyKeys";
    keys: AgencyPermissionKey[];
} | {
    type: "anyGranted";
};
export declare function resolveAgencyProcedure(path: string): AgencyRequirement | null;
export declare function requiredAccessForProcedureType(type: "query" | "mutation" | "subscription"): AgencyPermissionGrantedAccess;
