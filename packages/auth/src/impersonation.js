/** True when this session was created via Better Auth admin impersonation. */
export function isImpersonatedSession(session) {
    if (!session || !("impersonatedBy" in session))
        return false;
    const by = session.impersonatedBy;
    return typeof by === "string" && by.length > 0;
}
