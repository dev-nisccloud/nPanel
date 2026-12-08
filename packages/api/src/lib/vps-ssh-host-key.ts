import { createHash } from "node:crypto";
import { getRedisClient } from "./redis";

/**
 * VPS SSH host keys are trusted on first use, only after the user confirms the fingerprint,
 * and pinned per device. A changed key is refused until someone with access to the server resets it.
 */
const HOST_KEY_PIN = (deviceId: number) => `vps:ssh-host-key:${deviceId}`;

export type PinnedHostKey = {
	fingerprint: string;
	keyType: string;
	pinnedBy: string;
	pinnedAt: string;
};

export type HostKeyDecision =
	| { kind: "trusted" }
	| { kind: "pin" }
	| { kind: "unknown" }
	| { kind: "mismatch"; expected: string };

/** OpenSSH-style fingerprint of a raw public key blob, e.g. SHA256:u19m... */
export function sshHostKeyFingerprint(key: Buffer): string {
	return `SHA256:${createHash("sha256").update(key).digest("base64").replace(/=+$/, "")}`;
}

/** Algorithm name at the start of an SSH public key blob, e.g. ssh-ed25519. */
export function sshHostKeyType(key: Buffer): string {
	if (key.length < 4) return "unknown";
	const length = key.readUInt32BE(0);
	if (length <= 0 || length > 64 || key.length < 4 + length) return "unknown";
	return key.subarray(4, 4 + length).toString("ascii");
}

export function decideHostKey(params: {
	pinned: string | null;
	presented: string;
	accepted: string | null | undefined;
}): HostKeyDecision {
	if (params.pinned) {
		return params.pinned === params.presented
			? { kind: "trusted" }
			: { kind: "mismatch", expected: params.pinned };
	}
	return params.accepted && params.accepted === params.presented ? { kind: "pin" } : { kind: "unknown" };
}

function parsePin(raw: unknown): PinnedHostKey | null {
	const value = typeof raw === "string" ? safeJson(raw) : raw;
	if (!value || typeof value !== "object") return null;
	const row = value as Partial<PinnedHostKey>;
	if (typeof row.fingerprint !== "string" || !row.fingerprint.startsWith("SHA256:")) return null;
	return {
		fingerprint: row.fingerprint,
		keyType: typeof row.keyType === "string" ? row.keyType : "unknown",
		pinnedBy: typeof row.pinnedBy === "string" ? row.pinnedBy : "",
		pinnedAt: typeof row.pinnedAt === "string" ? row.pinnedAt : "",
	};
}

function safeJson(raw: string): unknown {
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}

function requireRedis() {
	const redis = getRedisClient();
	if (!redis) throw new Error("Redis is required to verify SSH host keys");
	return redis;
}

export async function getPinnedHostKey(deviceId: number): Promise<PinnedHostKey | null> {
	return parsePin(await requireRedis().get(HOST_KEY_PIN(deviceId)));
}

/** Pins only when nothing is pinned yet, so two racing first connections cannot overwrite each other. */
export async function pinHostKey(params: {
	deviceId: number;
	fingerprint: string;
	keyType: string;
	userId: string;
}): Promise<boolean> {
	const record: PinnedHostKey = {
		fingerprint: params.fingerprint,
		keyType: params.keyType,
		pinnedBy: params.userId,
		pinnedAt: new Date().toISOString(),
	};
	const result = await requireRedis().set(HOST_KEY_PIN(params.deviceId), JSON.stringify(record), { nx: true });
	return result === "OK";
}

export async function clearPinnedHostKey(deviceId: number): Promise<void> {
	await requireRedis().del(HOST_KEY_PIN(deviceId));
}
