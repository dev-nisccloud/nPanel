const AGENCY_ROLES = new Set(["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"]);

export type VpsSshTicketClaims = {
	userId: string;
	role: string | null;
	deviceId: number;
	teamSlug?: string;
	teamResourceCategory?: "vps" | "vds" | "dedicated";
};

export function parseVpsSshTicket(raw: unknown): VpsSshTicketClaims | null {
	let value: unknown = raw;
	if (typeof raw === "string") {
		try {
			value = JSON.parse(raw);
		} catch {
			return null;
		}
	}
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	const record = value as Record<string, unknown>;
	if (typeof record.userId !== "string" || record.userId.length === 0) return null;
	const deviceId =
		typeof record.deviceId === "number"
			? record.deviceId
			: typeof record.deviceId === "string"
				? Number.parseInt(record.deviceId, 10)
				: Number.NaN;
	if (!Number.isInteger(deviceId) || deviceId <= 0) return null;
	const role = typeof record.role === "string" ? record.role : null;
	const teamSlug = typeof record.teamSlug === "string" && record.teamSlug.length > 0 ? record.teamSlug : undefined;
	const category = record.teamResourceCategory;
	const teamResourceCategory =
		category === "vps" || category === "vds" || category === "dedicated" ? category : undefined;
	if (Boolean(teamSlug) !== Boolean(teamResourceCategory)) return null;
	return { userId: record.userId, role, deviceId, teamSlug, teamResourceCategory };
}

/** A customer ticket with no team is refused. Agency console tickets omit the team. */
export function vpsSshTicketOmitsRequiredTeam(claims: VpsSshTicketClaims): boolean {
	if (claims.teamSlug && claims.teamResourceCategory) return false;
	return !AGENCY_ROLES.has(claims.role ?? "");
}
