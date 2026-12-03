/**
 * Minimal port-43 WHOIS lookup, used only to find a domain's registration date for registries
 * that have no RDAP server (for example .us). The registry's WHOIS server is found through IANA.
 */
/** The ISO registration date for a domain, or null when it cannot be read. */
export declare function whoisRegistrationDate(domain: string): Promise<string | null>;
