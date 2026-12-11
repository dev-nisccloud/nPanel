/** Shown when an unexpected failure leaks SQL, stacks, or other internals. */
export declare const GENERIC_USER_ERROR_MESSAGE = "An error occurred. Please try again or contact support if the issue persists.";
export declare function isAgencySuperAdminRole(role?: string | null): boolean;
/**
 * Hide raw internals from everyone except agency super admins.
 * Expected client errors (not found, forbidden, validation) keep their message.
 */
export declare function formatUserFacingErrorMessage(opts: {
    message: string;
    code?: string | null;
    role?: string | null;
}): string;
