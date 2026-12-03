/**
 * Server-side client for the NISC Mail MCP admin routes.
 * The admin API key stays in NISC_MAIL_MCP_API_KEY and is never returned to the browser.
 */
export type MailMcpMailbox = {
    id: string;
    email: string;
    displayName: string;
    imapHost: string;
    imapPort: number;
    imapUsername: string;
    imapSecurity: string;
    smtpHost: string;
    smtpPort: number;
    smtpUsername: string;
    smtpSecurity: string;
    lastSyncAt: string | null;
    lastSyncError: string;
    createdAt: string;
    updatedAt: string;
};
export type MailMcpUser = {
    id: string;
    displayName: string;
    email: string;
    createdAt: string;
    mailboxCount: number;
    mailboxes: MailMcpMailbox[];
};
export type MailMcpIssuedUser = {
    id: string;
    token: string;
    displayName: string;
    email: string;
    setupUrl: string;
    mcpUrl: string;
};
export declare class MailMcpRequestError extends Error {
    readonly status: number;
    constructor(message: string, status: number);
}
export declare function mailMcpPublicUrls(): {
    setupUrl: string;
    mcpUrl: string;
};
export declare function listMailMcpUsers(): Promise<MailMcpUser[]>;
export declare function getMailMcpUser(id: string): Promise<MailMcpUser>;
export declare function createMailMcpUser(input: {
    displayName: string;
    email: string;
}): Promise<MailMcpIssuedUser>;
export declare function rotateMailMcpToken(id: string): Promise<MailMcpIssuedUser>;
export declare function deleteMailMcpUser(id: string): Promise<void>;
