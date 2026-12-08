import type { TeamPermissionGrantedAccess, TeamPermissionKey } from "../team-permissions/catalog";
import { hostingDomainCovers, hostingHostname } from "./hosting-domain";
export { hostingDomainCovers, hostingHostname };
export declare function isAgencyUserRole(role: string | null | undefined): boolean;
export declare function teamIdsLinkedToPleskSite(siteId: number): Promise<string[]>;
/**
 * Agency staff may act on any Plesk webspace. Customers must have a linked
 * nisc_client_subscription (or legacy service_subscription) for a team they can read.
 */
export declare function assertCanAccessPleskSite(params: {
    siteId: number;
    userId: string;
    role: string | null | undefined;
    teamId?: string;
    key?: TeamPermissionKey;
    access?: TeamPermissionGrantedAccess;
}): Promise<void>;
/**
 * Null means HQ staff, who can open any hosting domain.
 * A customer receives the primary domains of teams they can read and
 * that granted the requested permission.
 */
export declare function hostingDomainsForUser(params: {
    userId: string;
    role: string | null | undefined;
    key?: TeamPermissionKey;
    access?: TeamPermissionGrantedAccess;
}): Promise<string[] | null>;
export declare function assertCanAccessHostingDomain(params: {
    domain: string;
    userId: string;
    role: string | null | undefined;
    key?: TeamPermissionKey;
    access?: TeamPermissionGrantedAccess;
}): Promise<void>;
