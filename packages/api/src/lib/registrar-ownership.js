/** Pure ownership rules for registrar domains. No database, so they can be tested directly. */
/** Lower-case, no trailing dot, no spaces: `Example.COM.` becomes `example.com`. */
export function normalizeDomainName(value) {
    return (value ?? "").trim().toLowerCase().replace(/\.+$/, "");
}
/** Pure: whether the domain is in the owned set, by registrar id or by name. */
export function ownsDomain(owned, ref) {
    if (ref.openProviderId != null && ref.openProviderId > 0) {
        return owned.openProviderIds.has(ref.openProviderId);
    }
    const name = normalizeDomainName(ref.domainName);
    return name.length > 0 && owned.names.has(name);
}
