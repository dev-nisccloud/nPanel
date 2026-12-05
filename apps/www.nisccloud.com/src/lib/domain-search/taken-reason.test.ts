import { describe, expect, test } from "bun:test";
import { friendlyTakenReason } from "./taken-reason.ts";

describe("friendlyTakenReason", () => {
  test("turns registry wording into one plain line", () => {
    for (const raw of ["(00) The domain exists", "Domain exists", "in use", "In use"]) {
      expect(friendlyTakenReason(raw)).toBe("Already registered");
    }
  });

  test("keeps meaningful cases and hides unknown jargon", () => {
    expect(friendlyTakenReason("Reserved name")).toBe("Reserved by the registry");
    expect(friendlyTakenReason("(77) some registry code")).toBeNull();
    expect(friendlyTakenReason(undefined)).toBeNull();
  });
});
