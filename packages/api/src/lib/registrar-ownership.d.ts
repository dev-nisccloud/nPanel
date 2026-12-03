/** Pure ownership rules for registrar domains. No database, so they can be tested directly. */
/** Lower-case, no trailing dot, no spaces: `Example.COM.` becomes `example.com`. */
export declare function normalizeDomainName(value: string | null | undefined): string;
export type OwnedRegistrarDomains = {
    openProviderIds: Set<number>;
    names: Set<string>;
};
/** Pure: whether the domain is in the owned set, by registrar id or by name. */
export declare function ownsDomain(owned: OwnedRegistrarDomains, ref: {
    openProviderId?: number | null;
    domainName?: string | null;
}): boolean;
