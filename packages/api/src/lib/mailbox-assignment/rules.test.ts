import { describe, expect, test } from "bun:test";
import {
	capabilitiesRequiredForUpdate,
	deniedCapabilities,
	emptyGrants,
	mailboxEmailAddress,
	normalizeAliasLocalParts,
	normalizeForwardingAddresses,
	passwordError,
	readAssignedMailbox,
} from "./rules";

const packet = {
	packet: {
		mail: {
			get_info: {
				result: [
					{
						status: "ok",
						mailname: {
							name: "other",
							password: { value: "secret-other", type: "crypt" },
						},
					},
					{
						status: "ok",
						mailname: {
							name: "Info",
							password: { value: "secret-info", type: "crypt" },
							description: "Front desk",
							antivir: "inout",
							mailbox: { enabled: "true", quota: "104857600", usage: "1024" },
							forwarding: { enabled: "true", address: ["a@example.com", "b@example.com"] },
							alias: ["desk", "hello"],
							autoresponder: {
								enabled: "false",
								subject: "Away",
								text: "Back Monday",
								content_type: "text/plain",
								charset: "UTF-8",
								end_date: "0",
							},
							"outgoing-messages-mbox-limit": "40",
						},
					},
				],
			},
		},
	},
};

describe("mailbox assignment rules", () => {
	test("builds a lowercase mailbox address", () => {
		expect(mailboxEmailAddress("Info", "Example.com")).toBe("info@example.com");
		expect(mailboxEmailAddress("bad name", "example.com")).toBeNull();
	});

	test("a change asks only for the capabilities it uses", () => {
		expect(
			capabilitiesRequiredForUpdate({
				password: "something",
				mailbox: { quota: 1024 },
			}),
		).toEqual(["password", "quota"]);
		expect(capabilitiesRequiredForUpdate({})).toEqual([]);
	});

	test("missing grants are rejected and unused grants are left alone", () => {
		const grants = { ...emptyGrants(), password: true };
		expect(deniedCapabilities(grants, ["password", "forwarding"])).toEqual(["forwarding"]);
	});

	test("password rules match the hosting mail form", () => {
		expect(passwordError("short")).toMatch(/12 characters/);
		expect(passwordError("Longenough1!")).toBeNull();
	});

	test("forwarding and aliases keep a clean list", () => {
		expect(normalizeForwardingAddresses(["A@Example.com", "a@example.com", "nope"])).toEqual({
			error: '"nope" is not an email address.',
		});
		expect(normalizeAliasLocalParts(["Desk", "desk@example.com"])).toEqual({ aliases: ["desk"] });
	});

	test("reading a mailbox returns that address only and drops the password", () => {
		const settings = readAssignedMailbox(packet, "info");
		expect(settings?.mailName).toBe("info");
		expect(settings?.quota).toBe(104857600);
		expect(settings?.forwardingAddresses).toEqual(["a@example.com", "b@example.com"]);
		expect(settings?.aliases).toEqual(["desk", "hello"]);
		expect(settings?.outgoingMessagesLimit).toBe(40);
		expect(settings?.autoresponderEndDate).toBe("");
		expect(JSON.stringify(settings)).not.toContain("secret");
		expect(readAssignedMailbox(packet, "missing")).toBeNull();
	});
});
