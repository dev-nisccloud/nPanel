import { domainNamesFromPleskGet, subdomainIdsFromParsed } from "./hosting-domain";
export { domainNamesFromPleskGet, subdomainIdsFromParsed };
export declare function domainNamesOnPleskSite(siteId: number): Promise<string[]>;
export declare function assertParentDomainOnSite(siteId: number, parentDomain: string): Promise<void>;
export declare function buildSubdomainListXml(parentDomain: string): string;
export declare function assertSubdomainOnParent(params: {
    parentDomain: string;
    id?: number;
    name?: string;
}): Promise<void>;
