import { describe, expect, test } from "bun:test";
import {
  apiKeyAllowsPath,
  isApiKeyBlockedPath,
  validateNewApiKeyExpiry,
  validateNewApiKeyPermissions,
} from "./api-key-policy";

const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date("2026-11-29T12:00:00Z");
const available = new Set(["seoReports.list", "domains.search", "apiKeys.create"]);

describe("apiKeyAllowsPath", () => {
  test("legacy wildcard keys keep access except to key management", () => {
    expect(apiKeyAllowsPath(["*"], "domains.search")).toBe(true);
    expect(apiKeyAllowsPath(["*"], "apiKeys.create")).toBe(false);
    expect(apiKeyAllowsPath(["*"], "apiKeys.revoke")).toBe(false);
  });

  test("scoped keys only reach listed procedures", () => {
    expect(apiKeyAllowsPath(["domains.search"], "domains.search")).toBe(true);
    expect(apiKeyAllowsPath(["domains.search"], "seoReports.list")).toBe(false);
  });

  test("blocked paths", () => {
    expect(isApiKeyBlockedPath("apiKeys.list")).toBe(true);
    expect(isApiKeyBlockedPath("apiKeysExtra.list")).toBe(false);
  });
});

describe("validateNewApiKeyPermissions", () => {
  test("rejects wildcard, empty, blocked and unknown", () => {
    expect(validateNewApiKeyPermissions(["*"], available)).not.toBeNull();
    expect(validateNewApiKeyPermissions([], available)).not.toBeNull();
    expect(validateNewApiKeyPermissions(["apiKeys.create"], available)).not.toBeNull();
    expect(validateNewApiKeyPermissions(["nope.nope"], available)).not.toBeNull();
  });

  test("accepts known procedures", () => {
    expect(validateNewApiKeyPermissions(["domains.search", "seoReports.list"], available)).toBeNull();
  });
});

describe("validateNewApiKeyExpiry", () => {
  test("requires a future expiry within the maximum lifetime", () => {
    expect(validateNewApiKeyExpiry(null, now)).not.toBeNull();
    expect(validateNewApiKeyExpiry(new Date(now.getTime() - 1000), now)).not.toBeNull();
    expect(validateNewApiKeyExpiry(new Date(now.getTime() + 366 * DAY_MS), now)).not.toBeNull();
    expect(validateNewApiKeyExpiry(new Date(now.getTime() + 90 * DAY_MS), now)).toBeNull();
    expect(validateNewApiKeyExpiry(new Date(now.getTime() + 365 * DAY_MS), now)).toBeNull();
  });
});
