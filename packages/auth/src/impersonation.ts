/** True when this session was created via Better Auth admin impersonation. */
export function isImpersonatedSession(session: object | null | undefined): boolean {
  if (!session || !("impersonatedBy" in session)) return false;
  const by = (session as { impersonatedBy?: unknown }).impersonatedBy;
  return typeof by === "string" && by.length > 0;
}
