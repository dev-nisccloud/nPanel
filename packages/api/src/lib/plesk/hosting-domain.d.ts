export declare function hostingHostname(value: string): string;
/** True when the candidate is the owned domain or a host under it. */
export declare function hostingDomainCovers(ownedDomain: string, candidate: string): boolean;
export declare function dnsRecordIdsFromParsed(parsed: unknown): number[];
export declare function domainNamesFromPleskGet(parsed: unknown): string[];
export declare function subdomainIdsFromParsed(parsed: unknown): Array<{
    id: number;
    name: string;
}>;
