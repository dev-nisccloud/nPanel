import * as crypto from "node:crypto";

const SNS_CERT_HOST = /^sns\.[a-z0-9-]+\.amazonaws\.com$/;

type CertLoader = (url: string) => Promise<string>;

function textField(body: Record<string, unknown>, key: string): string | undefined {
	const value = body[key];
	return typeof value === "string" ? value : undefined;
}

/**
 * Byte string AWS documents for SNS signature verification.
 * Subject is included only when the notification actually has one.
 */
export function snsStringToSign(body: Record<string, unknown>): string | null {
	const type = textField(body, "Type");
	if (type !== "Notification" && type !== "SubscriptionConfirmation" && type !== "UnsubscribeConfirmation") {
		return null;
	}

	const keys =
		type === "Notification"
			? ["Message", "MessageId", ...(textField(body, "Subject") !== undefined ? ["Subject"] : []), "Timestamp", "TopicArn", "Type"]
			: ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"];

	const parts: string[] = [];
	for (const key of keys) {
		const value = textField(body, key);
		if (value === undefined) return null;
		parts.push(`${key}\n${value}\n`);
	}
	return parts.join("");
}

export function isTrustedSnsCertificateUrl(raw: string): boolean {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return false;
	}
	return (
		url.protocol === "https:" &&
		SNS_CERT_HOST.test(url.hostname) &&
		url.pathname.endsWith(".pem")
	);
}

async function loadCertificate(url: string): Promise<string> {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error("SNS certificate download failed");
	}
	return response.text();
}

/**
 * Confirm an SNS message was signed by Amazon. Returns false when the
 * signature, certificate address, or certificate itself does not check out.
 */
export async function verifySnsMessageSignature(
	body: Record<string, unknown>,
	loadCert: CertLoader = loadCertificate,
): Promise<boolean> {
	const signature = textField(body, "Signature");
	const certUrl = textField(body, "SigningCertURL") ?? textField(body, "SigningCertUrl");
	const version = textField(body, "SignatureVersion");
	const signed = snsStringToSign(body);
	if (!signature || !certUrl || !signed || (version !== "1" && version !== "2")) {
		return false;
	}
	if (!isTrustedSnsCertificateUrl(certUrl)) {
		return false;
	}

	let certificate: string;
	try {
		certificate = await loadCert(certUrl);
	} catch {
		return false;
	}

	try {
		const verifier = crypto.createVerify(version === "2" ? "RSA-SHA256" : "RSA-SHA1");
		verifier.update(signed, "utf8");
		return verifier.verify(certificate, signature, "base64");
	} catch {
		return false;
	}
}
