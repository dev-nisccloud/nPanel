export declare function assertDomainContactEditAccess(params: {
    userId: string;
    intent: "update" | "replace";
    teamSlug?: string | null;
    openProviderId?: number | null;
    domainName?: string | null;
}): Promise<void>;
