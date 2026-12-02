import { describe, expect, test } from "bun:test";

import { classifyVisit } from "./attribution.ts";

describe("classifyVisit", () => {
  test("google ads click", () => {
    const visit = classifyVisit({
      search: "?gclid=abc&utm_source=google&utm_medium=cpc&utm_campaign=brand&utm_term=cloud+hosting",
      referrer: "",
      pathname: "/",
    });
    expect(visit.channel).toBe("Google Ads");
    expect(visit.campaign).toBe("brand");
    expect(visit.term).toBe("cloud hosting");
  });

  test("organic google", () => {
    const visit = classifyVisit({
      search: "",
      referrer: "https://www.google.com/",
      pathname: "/hosting",
    });
    expect(visit.channel).toBe("Organic search");
    expect(visit.source).toBe("google.com");
  });

  test("direct", () => {
    const visit = classifyVisit({ search: "", referrer: "", pathname: "/contact" });
    expect(visit.channel).toBe("Direct");
  });

  test("ignores another nisc page as a referral", () => {
    const visit = classifyVisit({
      search: "",
      referrer: "https://npanel.nisccloud.com/hq",
      pathname: "/",
    });
    expect(visit.channel).toBe("Direct");
  });
});
