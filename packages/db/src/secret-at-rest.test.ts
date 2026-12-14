import { describe, expect, test } from "bun:test";
import { openSecret, openSecretOrEmpty, sealSecret } from "./secret-at-rest";

const KEY = "restore-test-key-must-be-32-characters";

describe("secrets at rest", () => {
	test("a sealed transfer code opens after a restore when the key is present", () => {
		process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY = KEY;
		const stored = sealSecret("EPP-CODE-8841");
		expect(stored.startsWith("enc1.")).toBe(true);
		expect(stored).not.toContain("EPP-CODE-8841");
		// The stored string is what a database backup would contain.
		expect(openSecret(stored)).toBe("EPP-CODE-8841");
	});

	test("an older plaintext value still opens", () => {
		expect(openSecret("legacy-epp-code")).toBe("legacy-epp-code");
	});

	test("a sealed value does not open with a different key", () => {
		process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY = KEY;
		const stored = sealSecret("ftp-secret");
		process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY = `${KEY}-other-host`;
		expect(() => openSecret(stored)).toThrow("Stored secret is not readable");
	});

	test("sign-in can continue when a stored token was sealed with another key", () => {
		process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY = KEY;
		const stored = sealSecret("google-access-token");
		process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY = `${KEY}-other-host`;
		expect(openSecretOrEmpty(stored)).toBe("");
		expect(openSecretOrEmpty("ya29.plaintext-token")).toBe("ya29.plaintext-token");
	});
});
