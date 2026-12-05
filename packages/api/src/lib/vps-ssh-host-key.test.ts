import { describe, expect, test } from "bun:test";
import { decideHostKey, sshHostKeyFingerprint, sshHostKeyType } from "./vps-ssh-host-key";

// A throwaway public key; ssh-keygen -lf prints the fingerprint below for it.
const HOST_KEY = Buffer.from("AAAAC3NzaC1lZDI1NTE5AAAAIBMHwtbkI9h+65CSxeoGLnHlUb1Xu0c8KWNjNR947qwg", "base64");
const HOST_KEY_FINGERPRINT = "SHA256:As8FQt4ZtWNKZoPlYNbIesI/lzYHANgAuBj2JzAf5C4";

describe("VPS SSH host key", () => {
	test("fingerprint and type match OpenSSH", () => {
		expect(sshHostKeyFingerprint(HOST_KEY)).toBe(HOST_KEY_FINGERPRINT);
		expect(sshHostKeyType(HOST_KEY)).toBe("ssh-ed25519");
		expect(sshHostKeyType(Buffer.from([0, 0]))).toBe("unknown");
	});

	test("an unknown key is never trusted without the user's confirmation", () => {
		expect(decideHostKey({ pinned: null, presented: HOST_KEY_FINGERPRINT, accepted: null })).toEqual({ kind: "unknown" });
		expect(decideHostKey({ pinned: null, presented: HOST_KEY_FINGERPRINT, accepted: "SHA256:other" })).toEqual({ kind: "unknown" });
		expect(decideHostKey({ pinned: null, presented: HOST_KEY_FINGERPRINT, accepted: HOST_KEY_FINGERPRINT })).toEqual({ kind: "pin" });
	});

	test("a pinned key must match, and a confirmation cannot override a mismatch", () => {
		expect(decideHostKey({ pinned: HOST_KEY_FINGERPRINT, presented: HOST_KEY_FINGERPRINT, accepted: null })).toEqual({ kind: "trusted" });
		expect(decideHostKey({ pinned: HOST_KEY_FINGERPRINT, presented: "SHA256:attacker", accepted: "SHA256:attacker" })).toEqual({
			kind: "mismatch",
			expected: HOST_KEY_FINGERPRINT,
		});
	});
});
