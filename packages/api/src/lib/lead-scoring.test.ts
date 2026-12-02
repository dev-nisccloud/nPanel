import { describe, expect, test } from "bun:test";
import { registrableDomain, scoreLead, type LeadScreeningFacts } from "./lead-scoring";

const base: LeadScreeningFacts = {
	email: "buyer@acme-supplies.com",
	message: "We would like a quote for hosting our company website.",
	elapsedMs: 45_000,
	domainAgeDays: 900,
	domainCannotReceiveMail: false,
	senderMarkedSpam: false,
	domainMarkedSpam: false,
};

describe("scoreLead", () => {
	test("an ordinary enquiry from an established domain is clean", () => {
		const result = scoreLead(base);
		expect(result.verdict).toBe("clean");
		expect(result.score).toBe(0);
	});

	test("a domain registered this month is held", () => {
		const result = scoreLead({ ...base, domainAgeDays: 12 });
		expect(result.verdict).toBe("review");
		expect(result.reasons.map((r) => r.code)).toContain("domain_under_30_days");
	});

	test("a domain under 90 days alone is not enough, but with a link it is held", () => {
		expect(scoreLead({ ...base, domainAgeDays: 60 }).verdict).toBe("clean");
		const withLink = scoreLead({
			...base,
			domainAgeDays: 60,
			message: "See our brief at https://example.com/brief",
		});
		expect(withLink.verdict).toBe("review");
	});

	test("a sender staff already marked as spam is held", () => {
		expect(scoreLead({ ...base, senderMarkedSpam: true }).verdict).toBe("review");
	});

	test("a request posted straight to the API with no browser timing scores", () => {
		const result = scoreLead({ ...base, elapsedMs: null });
		expect(result.reasons.map((r) => r.code)).toContain("no_browser_timing");
		expect(result.verdict).toBe("clean");
	});

	test("a submission within 3 seconds plus phishing wording is held", () => {
		const result = scoreLead({
			...base,
			elapsedMs: 800,
			message: "Please verify your account at the link below",
		});
		expect(result.verdict).toBe("review");
	});

	test("disposable email domains are held", () => {
		expect(scoreLead({ ...base, email: "x@mailinator.com" }).verdict).toBe("review");
	});
});

describe("registrableDomain", () => {
	test("keeps the registrable part of a hostname", () => {
		expect(registrableDomain("mail.example.com")).toBe("example.com");
		expect(registrableDomain("shop.example.co.ke")).toBe("example.co.ke");
		expect(registrableDomain("cocopat.us")).toBe("cocopat.us");
	});
});
