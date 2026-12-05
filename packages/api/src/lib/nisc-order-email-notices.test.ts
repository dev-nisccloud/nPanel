import { describe, expect, test } from "bun:test";
import {
	explainEmailSendFailure,
	isRegistrarBalanceFailure,
	latestEmailFailureNotice,
	planRegistrarBalanceRetry,
	staffOrderRecipients,
} from "./nisc-order-email-notices";

describe("isRegistrarBalanceFailure", () => {
	test("matches an empty registrar account", () => {
		expect(isRegistrarBalanceFailure("Item Domain: Insufficient balance")).toBe(true);
		expect(isRegistrarBalanceFailure("Your account has insufficient funds")).toBe(true);
	});

	test("does not match other provisioning errors", () => {
		expect(isRegistrarBalanceFailure("Transfer auth code invalid")).toBe(false);
		expect(isRegistrarBalanceFailure("Domain is already registered")).toBe(false);
	});
});

describe("planRegistrarBalanceRetry", () => {
	test("waits 15 minutes, then an hour, then stops", () => {
		expect(planRegistrarBalanceRetry({}, "Insufficient balance")).toEqual({
			attempt: 1,
			delaySeconds: 15 * 60,
		});
		expect(
			planRegistrarBalanceRetry({ registrarBalanceAutoRetries: 1 }, "Insufficient balance"),
		).toEqual({ attempt: 2, delaySeconds: 60 * 60 });
		expect(
			planRegistrarBalanceRetry({ registrarBalanceAutoRetries: 2 }, "Insufficient balance"),
		).toBeNull();
	});

	test("does not schedule for a different failure", () => {
		expect(planRegistrarBalanceRetry({}, "Domain is already registered")).toBeNull();
	});
});

describe("staffOrderRecipients", () => {
	test("always includes the shared mailbox and drops duplicates", () => {
		expect(
			staffOrderRecipients(["Admin@NiscCloud.com", "billing@nisccloud.com", "hq@nisccloud.com"]),
		).toEqual(["billing@nisccloud.com", "Admin@NiscCloud.com", "hq@nisccloud.com"]);
	});
});

describe("explainEmailSendFailure", () => {
	test("replaces the Bun render error", () => {
		expect(
			explainEmailSendFailure(
				"Expected CommonJS module to have a function wrapper. If you weren't messing around with Bun's internals, this is a bug in Bun",
			),
		).toBe("The email could not be built on this server.");
	});
});

describe("latestEmailFailureNotice", () => {
	test("hides a failure once the same email is sent later", () => {
		const logs = [
			{
				step: "worker_email_failed",
				createdAt: "2026-12-04T10:00:00.000Z",
				payload: { emailType: "order_received", error: "function wrapper" },
			},
			{
				step: "worker_email_sent",
				createdAt: "2026-12-04T11:00:00.000Z",
				payload: { emailType: "order_received" },
			},
		];
		expect(latestEmailFailureNotice(logs)).toBeNull();
	});

	test("keeps the newest failure that has no later success", () => {
		const notice = latestEmailFailureNotice([
			{
				step: "worker_email_failed",
				createdAt: "2026-12-04T12:00:00.000Z",
				payload: { emailType: "payment_receipt", error: "function wrapper" },
			},
		]);
		expect(notice).toBe(
			"The payment receipt email did not send. The email could not be built on this server.",
		);
	});
});
