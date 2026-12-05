/**
 * Who may touch which domain at the registrar.
 *
 * The registrar account belongs to Nisc Cloud and holds every customer's domains. A signed-in
 * customer must only reach domains their own account or team holds through a subscription. Nisc
 * HQ staff can reach all of them. This is checked on the server for every registrar call that
 * names a domain; hiding the button in the app is not enough because the API can be called
 * directly.
 */
import { normalizeDomainName, ownsDomain, type OwnedRegistrarDomains } from "./registrar-ownership";
export { normalizeDomainName, ownsDomain, type OwnedRegistrarDomains };
/** Every registrar domain the user's account or teams hold. */
export declare function loadOwnedRegistrarDomains(userId: string): Promise<OwnedRegistrarDomains>;
/**
 * Lets Nisc HQ staff through. For anyone else the domain must be held by their own account or one
 * of their teams, otherwise the call is refused before anything reaches the registrar.
 */
export declare function assertCanManageRegistrarDomain(userId: string, ref: {
    openProviderId?: number | null;
    domainName?: string | null;
}): Promise<void>;
/**
 * Domains this person can unlock or take a transfer code for.
 * That is the buyer, the team creator, or a team member whose role is OWNER.
 * HQ staff are not listed here; callers treat staff as allowed for every domain.
 */
export declare function loadTransferableRegistrarDomains(userId: string): Promise<OwnedRegistrarDomains>;
export type TransferAccessPurpose = "view" | "change" | "lock";
/**
 * Hostinger lets a shared admin manage DNS, and only the account owner can unlock a domain
 * or see its transfer code. The same rule applies to KeNIC and OpenProvider.
 * HQ staff are the registrar operator, so they can. A teammate who can open the domain still cannot.
 */
export declare function assertCanTransferRegistrarDomain(userId: string, ref: {
    openProviderId?: number | null;
    domainName?: string | null;
}, purpose: TransferAccessPurpose): Promise<void>;
