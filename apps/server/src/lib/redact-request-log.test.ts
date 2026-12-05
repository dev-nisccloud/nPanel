import { describe, expect, test } from "bun:test";
import { redactRequestLog } from "./redact-request-log";

describe("request log redaction", () => {
	test("hides a password carried in an encoded request address", () => {
		const line = `<-- GET /trpc/plesk.ftp.list?input=${encodeURIComponent('{"password":"secret"}')}`;
		const redacted = redactRequestLog(line);
		expect(redacted).toContain("[redacted]");
		expect(redacted).not.toContain("secret");
	});
});
