import { describe, expect, test } from "bun:test";
import { buildNebFailureMessage, describeNebFailure } from "./job-failure-text";

describe("describeNebFailure", () => {
	test("names an empty AI provider account", () => {
		expect(describeNebFailure("Request failed with status 402: Insufficient credit")).toMatch(
			/run out of credit/,
		);
	});

	test("names a rejected access key", () => {
		expect(describeNebFailure("Request failed with status 401 Unauthorized")).toMatch(
			/access key/,
		);
	});

	test("names a missing worker address", () => {
		expect(
			describeNebFailure(
				"Nisc Email Builder worker URL not configured. Set QSTASH_NISC_EMAIL_BUILDER_WORKER_ENDPOINT.",
			),
		).toMatch(/not set up/);
	});

	test("names a missing template file", () => {
		expect(describeNebFailure("ENOENT: no such file or directory, open 'x.html'")).toMatch(
			/template file is missing/,
		);
	});

	test("falls back to a generic sentence", () => {
		expect(describeNebFailure("something odd")).toMatch(/stopped before an email/);
	});
});

describe("buildNebFailureMessage", () => {
	test("never keeps a provider key", () => {
		const out = buildNebFailureMessage("401 Unauthorized for token r8_abcdefghijklmnop1234567890");
		expect(out).not.toContain("r8_abcdefghijklmnop");
		expect(out).toContain("[key]");
	});

	test("stays within the stored limit and keeps the reason first", () => {
		const out = buildNebFailureMessage(`429 ${"x".repeat(2000)}`);
		expect(out.length).toBeLessThanOrEqual(500);
		expect(out.startsWith("The AI provider is busy")).toBe(true);
	});
});
