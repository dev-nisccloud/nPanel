import { createHash, timingSafeEqual } from "node:crypto";

/** A running app needs one check. Two a minute stops a retry loop. Ten an hour covers a few devices on one address. */
export const RELEASE_CHECK_BURST = { limit: 2, windowSec: 60 };
export const RELEASE_CHECK_HOURLY = { limit: 10, windowSec: 3600 };
/** The file is fetched only after the check says the version changed. */
export const RELEASE_DOWNLOAD_HOURLY = { limit: 4, windowSec: 3600 };
export const RELEASE_DEPLOY_BURST = { limit: 30, windowSec: 60 };
export const RELEASE_DEPLOY_FAIL_HOURLY = { limit: 10, windowSec: 3600 };
export const RELEASE_MAX_BYTES = 512 * 1024 * 1024;

const CHANNEL = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const SEMVER_PART = /^(0|[1-9][0-9]{0,4})$/;
const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const CONTENT_TYPE = /^[a-z0-9][a-z0-9!#$&^_.+-]{0,80}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,80}$/i;

export const RELEASE_PLATFORMS = ["win", "mac", "linux", "any"] as const;
export type ReleasePlatform = (typeof RELEASE_PLATFORMS)[number];

export class ReleaseError extends Error {
  readonly status: 400 | 401 | 404 | 409 | 413 | 429 | 503;
  readonly retryAfterSec?: number;

  constructor(message: string, status: ReleaseError["status"], retryAfterSec?: number) {
    super(message);
    this.name = "ReleaseError";
    this.status = status;
    this.retryAfterSec = retryAfterSec;
  }
}

export function parseChannelSlug(value: string | undefined): string | null {
  const slug = value?.trim().toLowerCase() ?? "";
  return CHANNEL.test(slug) ? slug : null;
}

export function parseChannelName(value: string | null | undefined, slug: string): string | null {
  const name = value?.trim() || slug;
  if (name.length < 1 || name.length > 80) return null;
  if (/[\u0000-\u001F]/.test(name)) return null;
  return name;
}

export function parseSemver(value: string | undefined): string | null {
  const parts = value?.trim().split(".") ?? [];
  if (parts.length !== 3 || parts.some((part) => !SEMVER_PART.test(part))) return null;
  return parts.join(".");
}

export function compareSemver(left: string, right: string): number {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < 3; index++) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function parsePlatform(value: string | undefined | null): ReleasePlatform | null {
  if (value == null || value.trim() === "") return "any";
  const platform = value.trim().toLowerCase();
  return RELEASE_PLATFORMS.includes(platform as ReleasePlatform) ? (platform as ReleasePlatform) : null;
}

export function parseArtifactFileName(value: string | undefined): string | null {
  const name = value?.trim() ?? "";
  if (!FILE_NAME.test(name) || name.includes("..")) return null;
  return name;
}

export function parseSha256(value: string | undefined | null): string | null {
  if (value == null || value.trim() === "") return null;
  const hex = value.trim().toLowerCase();
  return SHA256.test(hex) ? hex : null;
}

export function parseContentType(value: string | undefined | null): string {
  const type = value?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!type) return "application/octet-stream";
  return CONTENT_TYPE.test(type) ? type : "application/octet-stream";
}

/** undefined means the caller did not send notes. null clears them. */
export function parseReleaseNotes(
  value: string | null | undefined,
  max: number,
): { ok: true; notes: string | null | undefined } | { ok: false } {
  if (value === undefined) return { ok: true, notes: undefined };
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  if (!cleaned) return { ok: true, notes: null };
  if (cleaned.length > max) return { ok: false };
  return { ok: true, notes: cleaned };
}

export function buildReleaseObjectKey(channel: string, version: string, fileName: string, id: string): string {
  return `releases/${channel}/${version}/${id}-${fileName}`;
}

export function publicReleaseFilePath(channel: string, version: string, fileName: string): string {
  return `/api/releases/${channel}/${version}/${encodeURIComponent(fileName)}`;
}

export function releaseFingerprint(notes: string | null, sha256s: string[]): string {
  const hash = createHash("sha256");
  hash.update(notes ?? "");
  hash.update("\n");
  for (const sha of [...sha256s].sort()) hash.update(sha);
  return hash.digest("hex").slice(0, 16);
}

export function releaseEtag(channel: string, version: string, platform: string | null, fingerprint: string): string {
  const platformPart = platform ? `-${platform}` : "";
  return `"${channel}-${version}${platformPart}-${fingerprint}"`;
}

export function etagMatches(header: string | null, etag: string): boolean {
  if (!header) return false;
  const expected = etag.replace(/^"|"$/g, "");
  return header.split(",").some((part) => {
    const token = part.trim().replace(/^W\//i, "").replace(/^"|"$/g, "");
    if (!token || token === "*") return false;
    return token === expected;
  });
}

export function readDeployKey(authorization: string | null | undefined): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  const key = match?.[1] ?? "";
  if (key.length < 16 || key.length > 256) return null;
  return key;
}

/** Compare hashes so the check takes the same time for a wrong key and a key of a different length. */
export function deployKeyMatches(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

export function sha256Matches(left: string, right: string): boolean {
  if (!SHA256.test(left) || !SHA256.test(right)) return false;
  return timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"));
}

export function releaseClientKey(ip: string | null | undefined): string {
  const cleaned = (ip ?? "unknown").replace(/[^a-zA-Z0-9.:]/g, "").slice(0, 80);
  return cleaned || "unknown";
}
