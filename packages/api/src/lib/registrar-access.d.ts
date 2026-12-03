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
