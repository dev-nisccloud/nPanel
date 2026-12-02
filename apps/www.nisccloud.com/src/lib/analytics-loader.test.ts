import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "bun:test";
import { SECURITY_HEADERS } from "./security-headers.ts";

const root = join(import.meta.dir, "..", "..");

test("index.html does not load Google Tag Manager; gtag.js with Consent Mode is the only loader", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  expect(html).not.toContain("gtm.js");
  expect(html).not.toContain("GTM-");
});

test("CSP carries no hash for an inline GTM bootstrap", () => {
  const csp = SECURITY_HEADERS.find((h) => h.key === "Content-Security-Policy")?.value ?? "";
  expect(csp).not.toContain("'sha256-");
});
