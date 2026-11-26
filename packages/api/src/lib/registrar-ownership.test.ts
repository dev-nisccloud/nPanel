import { describe, expect, test } from "bun:test";
import { normalizeDomainName, ownsDomain, type OwnedRegistrarDomains } from "./registrar-ownership";

const owned: OwnedRegistrarDomains = {
	openProviderIds: new Set([101, 202]),
	names: new Set(["mine.com", "also-mine.co.ke"]),
};

describe("normalizeDomainName", () => {
	test("lower-cases and removes spaces and trailing dots", () => {
		expect(normalizeDomainName("  Mine.COM.  ")).toBe("mine.com");
		expect(normalizeDomainName(null)).toBe("");
	});
});

describe("ownsDomain", () => {
	test("allows a registrar id the caller holds", () => {
		expect(ownsDomain(owned, { openProviderId: 101 })).toBe(true);
	});

	test("refuses a registrar id the caller does not hold", () => {
		expect(ownsDomain(owned, { openProviderId: 999 })).toBe(false);
	});

	test("the id decides when both are given, so a held name cannot vouch for someone else's id", () => {
		expect(ownsDomain(owned, { openProviderId: 999, domainName: "mine.com" })).toBe(false);
	});

	test("allows a held name in any letter case", () => {
		expect(ownsDomain(owned, { domainName: "Also-Mine.co.ke" })).toBe(true);
	});

	test("refuses other names, partial names and wildcard tricks", () => {
		expect(ownsDomain(owned, { domainName: "other.com" })).toBe(false);
		expect(ownsDomain(owned, { domainName: "mine" })).toBe(false);
		expect(ownsDomain(owned, { domainName: "%" })).toBe(false);
		expect(ownsDomain(owned, { domainName: "%.com" })).toBe(false);
		expect(ownsDomain(owned, { domainName: "mine.com.evil.com" })).toBe(false);
	});

	test("refuses when nothing identifies a domain", () => {
		expect(ownsDomain(owned, {})).toBe(false);
		expect(ownsDomain(owned, { openProviderId: 0, domainName: "" })).toBe(false);
	});

	test("an account with no domains owns nothing", () => {
		const empty: OwnedRegistrarDomains = { openProviderIds: new Set(), names: new Set() };
		expect(ownsDomain(empty, { openProviderId: 101 })).toBe(false);
		expect(ownsDomain(empty, { domainName: "mine.com" })).toBe(false);
	});
});
