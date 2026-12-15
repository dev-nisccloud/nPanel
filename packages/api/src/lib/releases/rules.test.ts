import { describe, expect, test } from "bun:test";
import {
  RELEASE_CHECK_BURST,
  RELEASE_CHECK_HOURLY,
  RELEASE_DOWNLOAD_HOURLY,
  buildReleaseObjectKey,
  compareSemver,
  deployKeyMatches,
  etagMatches,
  parseArtifactFileName,
  parseChannelSlug,
  parseSemver,
  publicReleaseFilePath,
  readDeployKey,
  releaseEtag,
  releaseFingerprint,
  sha256Matches,
} from "./rules";

describe("release version checks stay one cheap call", () => {
  test("a client may check twice a minute and ten times an hour, and download four times an hour", () => {
    expect(RELEASE_CHECK_BURST).toEqual({ limit: 2, windowSec: 60 });
    expect(RELEASE_CHECK_HOURLY).toEqual({ limit: 10, windowSec: 3600 });
    expect(RELEASE_DOWNLOAD_HOURLY).toEqual({ limit: 4, windowSec: 3600 });
  });
});

describe("release names", () => {
  test("accepts an app slug and a dotted version", () => {
    expect(parseChannelSlug("email-client")).toBe("email-client");
    expect(parseChannelSlug("Email-Client")).toBe("email-client");
    expect(parseChannelSlug("-email")).toBeNull();
    expect(parseChannelSlug("a-")).toBeNull();
    expect(parseSemver("1.0.0")).toBe("1.0.0");
    expect(parseSemver("v1.0.0")).toBeNull();
    expect(parseSemver("01.0.0")).toBeNull();
    expect(compareSemver("1.0.0", "1.0.1")).toBeLessThan(0);
    expect(compareSemver("1.2.0", "1.1.9")).toBeGreaterThan(0);
  });

  test("keeps file names inside one path segment", () => {
    expect(parseArtifactFileName("NiscMail-Setup.exe")).toBe("NiscMail-Setup.exe");
    expect(parseArtifactFileName("../secret.exe")).toBeNull();
    expect(parseArtifactFileName("a/b.exe")).toBeNull();
    expect(parseArtifactFileName("file..exe")).toBeNull();
  });

  test("object keys stay under the release prefix and public paths do not include them", () => {
    expect(buildReleaseObjectKey("email-client", "1.0.0", "NiscMail-Setup.exe", "abc")).toBe(
      "releases/email-client/1.0.0/abc-NiscMail-Setup.exe",
    );
    expect(publicReleaseFilePath("email-client", "1.0.0", "NiscMail-Setup.exe")).toBe(
      "/api/releases/email-client/1.0.0/NiscMail-Setup.exe",
    );
  });
});

describe("release deploy key", () => {
  test("reads a bearer key and compares it without accepting a short or empty value", () => {
    expect(readDeployKey("Bearer deploy-key-value-123456")).toBe("deploy-key-value-123456");
    expect(readDeployKey("Bearer short")).toBeNull();
    expect(readDeployKey("Basic deploy-key-value-123456")).toBeNull();
    expect(deployKeyMatches("deploy-key-value-123456", "deploy-key-value-123456")).toBe(true);
    expect(deployKeyMatches("deploy-key-value-123456", "other-deploy-key-654321")).toBe(false);
    expect(deployKeyMatches("", "deploy-key-value-123456")).toBe(false);
  });
});

describe("release check cache", () => {
  test("one etag matches the quoted, weak and bare forms from the previous check", () => {
    const fingerprint = releaseFingerprint("Ready to install", ["b".repeat(64), "a".repeat(64)]);
    expect(fingerprint).toHaveLength(16);
    expect(releaseFingerprint("Ready to install", ["b".repeat(64), "a".repeat(64)])).toBe(fingerprint);
    const etag = releaseEtag("email-client", "1.0.0", "win", fingerprint);
    expect(etagMatches(etag, etag)).toBe(true);
    expect(etagMatches(`W/${etag}`, etag)).toBe(true);
    expect(etagMatches(etag.slice(1, -1), etag)).toBe(true);
    expect(etagMatches("*", etag)).toBe(false);
    expect(etagMatches(releaseEtag("email-client", "1.0.1", "win", fingerprint), etag)).toBe(false);
  });

  test("file hashes compare in full", () => {
    const sha = "a".repeat(64);
    expect(sha256Matches(sha, sha)).toBe(true);
    expect(sha256Matches(sha, "b".repeat(64))).toBe(false);
  });
});
