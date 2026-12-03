/** Only the Plesk one-time session URL may be handed to the browser. */
export declare function assertPleskPhpMyAdminSsoUrl(url: string, databaseId: number): string;
export declare function createPhpMyAdminSsoRedirect(params: {
    siteId: number;
    databaseId: number;
    userId: string;
    role: string | null | undefined;
    teamId?: string;
    userIp?: string | null;
}): Promise<string>;
