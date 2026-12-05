import { describe, expect, test } from "bun:test";
import { auditCheckCategory, auditCheckLabel } from "./seo-audit-labels";

describe("auditCheckLabel", () => {
  test("vendor keys and older stored titles read as plain language", () => {
    expect(auditCheckLabel("no_image_alt")).toBe("Images without alt text");
    expect(auditCheckLabel("no image alt")).toBe("Images without alt text");
    expect(auditCheckLabel("  No Description ")).toBe("Pages without a meta description");
  });

  test("labels are stable when applied twice", () => {
    expect(auditCheckLabel(auditCheckLabel("duplicate_title"))).toBe("Duplicate titles");
  });

  test("unknown checks fall back to sentence case", () => {
    expect(auditCheckLabel("some_new_check")).toBe("Some new check");
  });

  test("checks are grouped the same way from keys, old titles and new labels", () => {
    for (const k of ["no_image_alt", "no image alt", "Images without alt text", "duplicate_title", "Pages without a meta description"]) {
      expect(auditCheckCategory(k)).toBe("content");
    }
    for (const k of ["low_readability_rate", "Pages that are hard to read"]) expect(auditCheckCategory(k)).toBe("content");
    for (const k of ["broken_links", "Broken links", "is_orphan_page", "Pages nothing links to"]) expect(auditCheckCategory(k)).toBe("link");
    for (const k of ["is_5xx_code", "high_loading_time", "Redirect chains", "no_content_encoding", "Pages served without compression", "some_new_check"]) {
      expect(auditCheckCategory(k)).toBe("technical");
    }
  });
});
