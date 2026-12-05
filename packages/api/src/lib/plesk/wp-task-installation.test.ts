import { describe, expect, test } from "bun:test";
import { installationIdsFromWpTask } from "./wp-meta-parser";

describe("WordPress background task site id", () => {
  test("reads the site id from the task and ignores unrelated numbers", () => {
    expect(installationIdsFromWpTask({
      id: 44,
      progress: 12,
      publicParams: { installationId: { value: 9, meta: {} } },
    })).toEqual([9]);
  });

  test("reads a list of site ids", () => {
    expect(installationIdsFromWpTask({
      installationsIds: [3, "4", 0],
    })).toEqual([3, 4]);
  });

  test("returns nothing when the task does not name a site", () => {
    expect(installationIdsFromWpTask({ id: 8, code: "install", status: "running" })).toEqual([]);
  });
});
