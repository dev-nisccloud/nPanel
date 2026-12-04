import { dnsRecordIdsFromParsed } from "./hosting-domain";
export { dnsRecordIdsFromParsed };
/** The record must already be in this site's zone. A miss is the same answer as no access. */
export declare function assertDnsRecordOnSite(siteId: number, recordId: number): Promise<void>;
