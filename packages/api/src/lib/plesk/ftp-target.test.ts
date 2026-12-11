import { describe, expect, test } from "bun:test";
import { sharedHostingFtpAllowed } from "./ftp-target";

describe("shared hosting FTP target", () => {
	test("allows the shared hosting hostname on FTP ports", () => {
		expect(sharedHostingFtpAllowed("orion.nisccloud.com", 21)).toBe(true);
		expect(sharedHostingFtpAllowed("ORION.nisccloud.com.", 990)).toBe(true);
	});

	test("rejects addresses the browser could use to reach something else", () => {
		expect(sharedHostingFtpAllowed("127.0.0.1", 21)).toBe(false);
		expect(sharedHostingFtpAllowed("169.254.169.254", 80)).toBe(false);
		expect(sharedHostingFtpAllowed("10.0.0.5", 21)).toBe(false);
		expect(sharedHostingFtpAllowed("[::1]", 21)).toBe(false);
		expect(sharedHostingFtpAllowed("evil.example", 21)).toBe(false);
		expect(sharedHostingFtpAllowed("orion.nisccloud.com", 22)).toBe(false);
		expect(sharedHostingFtpAllowed("orion.nisccloud.com", 5432)).toBe(false);
	});
});
