export type ClientRole = "AGENCY_SUPER_ADMIN" | "AGENCY_ADMIN" | "AGENCY_USER" | "CUSTOMER";

export type ClientDisplay = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	role: ClientRole;
	status: string;
	image: string | null;
	lastLoginAt: Date | null;
	createdAt: Date | null;
	updatedAt: Date | null;
};

const ROLES: readonly ClientRole[] = [
	"AGENCY_SUPER_ADMIN",
	"AGENCY_ADMIN",
	"AGENCY_USER",
	"CUSTOMER",
];

function text(value: unknown): string {
	return typeof value === "string" ? value : "";
}

function when(value: unknown): Date | null {
	if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
	if (typeof value === "string" || typeof value === "number") {
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? null : date;
	}
	return null;
}

function role(value: unknown): ClientRole {
	const match = ROLES.find((item) => item === value);
	return match ?? "CUSTOMER";
}

/** Cache rows and the user-profile fallback do not share one field type. Read only the values this screen shows. */
export function toClientDisplay(source: object): ClientDisplay {
	const row: Record<string, unknown> = { ...source };
	return {
		id: text(row.id),
		name: text(row.name),
		email: text(row.email),
		emailVerified: row.emailVerified === true,
		role: role(row.role),
		status: text(row.status),
		image: typeof row.image === "string" ? row.image : null,
		lastLoginAt: when(row.lastLoginAt),
		createdAt: when(row.createdAt),
		updatedAt: when(row.updatedAt),
	};
}
