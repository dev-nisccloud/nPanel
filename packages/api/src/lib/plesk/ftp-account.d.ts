/**
 * The FTP login and password come from the hosting account the caller can open.
 * The username and password on the request are ignored.
 */
export declare function resolveOwnedFtpLogin(params: {
    pleskSubscriptionId: string | undefined;
    userId: string;
    role: string | null;
}): Promise<{
    user: string;
    password: string;
}>;
