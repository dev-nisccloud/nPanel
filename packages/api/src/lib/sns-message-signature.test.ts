import { createSign, generateKeyPairSync } from "node:crypto";
import { describe, expect, test } from "bun:test";
import {
	isTrustedSnsCertificateUrl,
	snsStringToSign,
	verifySnsMessageSignature,
} from "./sns-message-signature";

const keys = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicPem = keys.publicKey.export({ type: "spki", format: "pem" }).toString();

function signed(body: Record<string, string>, version: "1" | "2"): Record<string, string> {
	const payload = snsStringToSign(body);
	if (!payload) throw new Error("fixture is not signable");
	const signer = createSign(version === "2" ? "RSA-SHA256" : "RSA-SHA1");
	signer.update(payload, "utf8");
	return {
		...body,
		Signature: signer.sign(keys.privateKey, "base64"),
		SignatureVersion: version,
		SigningCertURL: "https://sns.eu-central-1.amazonaws.com/SimpleNotificationService-example.pem",
	};
}

const notification = {
	Type: "Notification",
	MessageId: "msg-1",
	TopicArn: "arn:aws:sns:eu-central-1:123:email-events",
	Message: "{\"eventType\":\"Delivery\"}",
	Timestamp: "2026-12-04T10:00:00.000Z",
};

describe("sns message signature", () => {
	test("accepts a SHA-256 signature from a trusted certificate host", async () => {
		const body = signed(notification, "2");
		expect(await verifySnsMessageSignature(body, async () => publicPem)).toBe(true);
	});

	test("rejects a changed message and an untrusted certificate host", async () => {
		const body = signed(notification, "2");
		body.Message = "{\"eventType\":\"Bounce\"}";
		expect(await verifySnsMessageSignature(body, async () => publicPem)).toBe(false);
		expect(isTrustedSnsCertificateUrl("http://sns.eu-central-1.amazonaws.com/cert.pem")).toBe(false);
		expect(isTrustedSnsCertificateUrl("https://example.com/cert.pem")).toBe(false);
	});

	test("refuses a notification that has no signature", async () => {
		expect(await verifySnsMessageSignature(notification, async () => publicPem)).toBe(false);
	});
});
