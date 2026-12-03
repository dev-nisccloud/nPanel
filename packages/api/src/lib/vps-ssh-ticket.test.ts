import { describe, expect, test } from "bun:test";
import { parseVpsSshTicket, vpsSshTicketOmitsRequiredTeam } from "./vps-ssh-ticket";

describe("VPS SSH ticket", () => {
	test("reads a ticket that names the user and device", () => {
		const claims = parseVpsSshTicket({
			userId: "user_1",
			role: "CUSTOMER",
			deviceId: 42,
			teamSlug: "acme",
			teamResourceCategory: "vps",
		});
		expect(claims).toEqual({
			userId: "user_1",
			role: "CUSTOMER",
			deviceId: 42,
			teamSlug: "acme",
			teamResourceCategory: "vps",
		});
	});

	test("rejects a bare user id from the old ticket format", () => {
		expect(parseVpsSshTicket("user_1")).toBeNull();
	});

	test("rejects a ticket whose team fields do not match", () => {
		expect(
			parseVpsSshTicket({
				userId: "user_1",
				role: "CUSTOMER",
				deviceId: 42,
				teamSlug: "acme",
			}),
		).toBeNull();
	});

	test("a customer ticket without a team is refused", () => {
		expect(vpsSshTicketOmitsRequiredTeam({ userId: "user_1", role: "CUSTOMER", deviceId: 42 })).toBe(true);
	});

	test("an agency console ticket does not need a team", () => {
		expect(vpsSshTicketOmitsRequiredTeam({ userId: "staff_1", role: "AGENCY_ADMIN", deviceId: 42 })).toBe(false);
	});
});
