export type MfaContextState = {
    mfaRequired: boolean;
    mfaVerified: boolean;
};
/**
 * Single round-trip MFA lookup for tRPC context creation.
 * With MFA on, a session counts as verified only when its MFA row has `verifiedAt`;
 * a missing row means not verified.
 */
export declare function resolveMfaContextState(sessionUserId: string, sessionId: string): Promise<MfaContextState>;
