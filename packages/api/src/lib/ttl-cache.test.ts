import { describe, expect, test } from "bun:test";
import { TtlCache } from "./ttl-cache";

describe("TtlCache", () => {
  test("returns a value until its lifetime has passed", () => {
    const cache = new TtlCache<string>(1_000);
    cache.set("sites", "fresh", 0);
    expect(cache.get("sites", 999)).toBe("fresh");
    expect(cache.get("sites", 1_000)).toBeUndefined();
  });

  test("keeps entries separate", () => {
    const cache = new TtlCache<number>(1_000);
    cache.set("a", 1, 0);
    cache.set("b", 2, 0);
    expect(cache.get("a", 0)).toBe(1);
    expect(cache.get("missing", 0)).toBeUndefined();
  });
});
