import { expect, test } from "bun:test";
import { isStagingHost } from "./staging-host.ts";

test("staging host check ignores the port", () => {
  expect(isStagingHost("staging.nisccloud.com")).toBe(true);
  expect(isStagingHost("staging.nisccloud.com:443")).toBe(true);
  expect(isStagingHost("nisccloud.com")).toBe(false);
  expect(isStagingHost("www.nisccloud.com")).toBe(false);
});
