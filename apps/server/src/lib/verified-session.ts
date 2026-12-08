import { auth } from "@npanel/auth";
import { isImpersonatedSession } from "@npanel/auth/impersonation";
import { resolveReauthRequired } from "@npanel/auth/session-security";
import { resolveMfaContextState } from "@npanel/api/lib/mfa-context";

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

/**
 * Session for routes outside tRPC, with the same MFA and re-auth gate as `protectedProcedure`.
 * Returns null when signed out, when MFA is on but not verified for this session,
 * or when the session must re-enter its password.
 */
export async function getVerifiedSession(headers: Headers): Promise<AuthSession | null> {
  const session = await auth.api.getSession({ headers });
  const userId = session?.user?.id;
  const sessionId = session?.session?.id;
  if (!session || !userId || !sessionId) return null;

  if (isImpersonatedSession(session.session as { impersonatedBy?: string | null })) {
    return session;
  }

  const [mfa, reauthRequired] = await Promise.all([
    resolveMfaContextState(userId, sessionId),
    resolveReauthRequired(sessionId),
  ]);
  if (mfa.mfaRequired && !mfa.mfaVerified) return null;
  if (reauthRequired) return null;
  return session;
}
