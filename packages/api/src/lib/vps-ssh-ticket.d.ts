export type VpsSshTicketClaims = {
    userId: string;
    role: string | null;
    deviceId: number;
    teamSlug?: string;
    teamResourceCategory?: "vps" | "vds" | "dedicated";
};
export declare function parseVpsSshTicket(raw: unknown): VpsSshTicketClaims | null;
/** A customer ticket with no team is refused. Agency console tickets omit the team. */
export declare function vpsSshTicketOmitsRequiredTeam(claims: VpsSshTicketClaims): boolean;
