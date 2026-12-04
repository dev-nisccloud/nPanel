import { db, eq } from "@npanel/db";
import { userMfaSession, userMfaSettings } from "@npanel/db/schema/auth-extras";

export type MfaContextState = {
  mfaRequired: boolean;
  mfaVerified: boolean;
};

/**
 * Single round-trip MFA lookup for tRPC context creation.
 * With MFA on, a session counts as verified only when its MFA row has `verifiedAt`;
 * a missing row means not verified.
 */
export async function resolveMfaContextState(
  sessionUserId: string,
  sessionId: string,
): Promise<MfaContextState> {
  const rows = await db
    .select({
      emailOtpEnabled: userMfaSettings.emailOtpEnabled,
      verifiedAt: userMfaSession.verifiedAt,
    })
    .from(userMfaSettings)
    .leftJoin(userMfaSession, eq(userMfaSession.sessionId, sessionId))
    .where(eq(userMfaSettings.userId, sessionUserId))
    .limit(1);

  const row = rows[0];
  if (!row?.emailOtpEnabled) {
    return { mfaRequired: false, mfaVerified: true };
  }

  return {
    mfaRequired: true,
    mfaVerified: row.verifiedAt != null,
  };
}
