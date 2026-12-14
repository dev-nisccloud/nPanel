import {
	createCipheriv,
	createDecipheriv,
	randomBytes,
	scryptSync,
} from "node:crypto";

const PREFIX = "enc1.";
const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32;

let cachedKey: { secret: string; key: Buffer } | null = null;

function encryptionKey(): Buffer {
	const secret = process.env.CUSTOMER_OAUTH_ENCRYPTION_KEY;
	if (!secret) {
		if (process.env.NODE_ENV === "production") {
			throw new Error("CUSTOMER_OAUTH_ENCRYPTION_KEY is required");
		}
		return Buffer.alloc(KEY_LENGTH, "dev-key-not-secure");
	}
	if (secret.length < KEY_LENGTH) {
		throw new Error(
			`CUSTOMER_OAUTH_ENCRYPTION_KEY must be at least ${KEY_LENGTH} characters`,
		);
	}
	if (cachedKey?.secret === secret) return cachedKey.key;
	const key = scryptSync(secret, "oauth-salt", KEY_LENGTH);
	cachedKey = { secret, key };
	return key;
}

/**
 * Seal a secret for storage. A value that is already sealed is left as it is.
 * An empty value is left empty. Older plaintext rows are still accepted by
 * {@link openSecret}.
 */
export function sealSecret(plaintext: string): string {
	if (!plaintext || plaintext.startsWith(PREFIX)) return plaintext;
	const iv = randomBytes(16);
	const cipher = createCipheriv(ALGORITHM, encryptionKey(), iv);
	const encrypted = Buffer.concat([
		cipher.update(plaintext, "utf8"),
		cipher.final(),
	]);
	const tag = cipher.getAuthTag();
	return `${PREFIX}${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Open a stored secret. Plaintext from before sealing was added is returned
 * unchanged, so existing rows keep working. A sealed value that does not
 * match the key is refused.
 */
export function openSecret(stored: string): string {
	if (!stored || !stored.startsWith(PREFIX)) return stored;
	const parts = stored.slice(PREFIX.length).split(":");
	if (parts.length !== 3) {
		throw new Error("Stored secret is not readable");
	}
	const [ivHex, tagHex, dataHex] = parts;
	if (!ivHex || !tagHex || !dataHex) {
		throw new Error("Stored secret is not readable");
	}
	try {
		const decipher = createDecipheriv(
			ALGORITHM,
			encryptionKey(),
			Buffer.from(ivHex, "hex"),
		);
		decipher.setAuthTag(Buffer.from(tagHex, "hex"));
		const opened = Buffer.concat([
			decipher.update(Buffer.from(dataHex, "hex")),
			decipher.final(),
		]);
		return opened.toString("utf8");
	} catch {
		throw new Error("Stored secret is not readable");
	}
}

/**
 * Open a stored secret when a failed read must not abort the caller.
 * Sign-in loads old Google tokens only to replace them. A ciphertext sealed
 * with another key used to throw inside that load and Better Auth turned the
 * throw into `/?error=internal_server_error`.
 */
export function openSecretOrEmpty(stored: string): string {
	try {
		return openSecret(stored);
	} catch {
		return "";
	}
}

/** Seal `transferAuthCode` inside order metadata. Other fields stay as they are. */
export function sealTransferCodeMetadata<T>(metadata: T): T {
	if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
		return metadata;
	}
	const record = metadata as Record<string, unknown>;
	const code = record.transferAuthCode;
	if (typeof code !== "string" || code.length === 0) return metadata;
	return { ...record, transferAuthCode: sealSecret(code) } as T;
}

/** Open `transferAuthCode` when a stored order is read back. */
export function openTransferCodeMetadata<T>(metadata: T): T {
	if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
		return metadata;
	}
	const record = metadata as Record<string, unknown>;
	const code = record.transferAuthCode;
	if (typeof code !== "string" || code.length === 0) return metadata;
	return { ...record, transferAuthCode: openSecret(code) } as T;
}
