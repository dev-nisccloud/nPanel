import { describe, expect, test } from "bun:test";

import { addBusinessMinutes, businessMinutesBetween, isWithinBusinessHours } from "./business-hours";
import { pipelineKeyForLead } from "./lead-routing";

/** Nairobi local time as a Date (Nairobi is UTC+3). */
function nairobi(iso: string) {
  return new Date(`${iso}+03:00`);
}

describe("pipelineKeyForLead", () => {
  test("uses the plan or offer name before the service value", () => {
    expect(pipelineKeyForLead({ service: "market", serviceName: "Web Hosting" })).toBe("hosting");
    expect(pipelineKeyForLead({ service: "market", serviceName: "Nisc Mail" })).toBe("email");
    expect(pipelineKeyForLead({ service: "custom", serviceName: "Project enquiry: Custom software or app" })).toBe(
      "software",
    );
    expect(pipelineKeyForLead({ service: "market", serviceName: "Ovnia Discover: Enterprise" })).toBe("enterprise");
    expect(pipelineKeyForLead({ service: "market", serviceName: "Ovnia Discover" })).toBe("managed");
    expect(pipelineKeyForLead({ service: "create", serviceName: "Project enquiry: Website or online store" })).toBe(
      "websites",
    );
    expect(pipelineKeyForLead({ service: "launch", serviceName: "Project enquiry: Cloud infrastructure" })).toBe(
      "hosting",
    );
  });

  test("falls back to the service value, then General enquiries", () => {
    expect(pipelineKeyForLead({ service: "create" })).toBe("websites");
    expect(pipelineKeyForLead({ service: "software" })).toBe("software");
    expect(pipelineKeyForLead({ service: "automate" })).toBe("managed");
    expect(pipelineKeyForLead({ service: "full" })).toBe("general");
    expect(pipelineKeyForLead({ service: "custom" })).toBe("general");
    expect(pipelineKeyForLead({ source: "chat" })).toBe("general");
  });
});

describe("business hours", () => {
  test("two hours inside a weekday", () => {
    expect(addBusinessMinutes(nairobi("2026-11-23T09:00:00"), 120).toISOString()).toBe(
      nairobi("2026-11-23T11:00:00").toISOString(),
    );
  });

  test("rolls over the weekday close into the next morning", () => {
    expect(addBusinessMinutes(nairobi("2026-11-23T16:30:00"), 120).toISOString()).toBe(
      nairobi("2026-11-24T09:30:00").toISOString(),
    );
  });

  test("a lead before opening starts the clock at 08:00", () => {
    expect(addBusinessMinutes(nairobi("2026-11-23T06:15:00"), 120).toISOString()).toBe(
      nairobi("2026-11-23T10:00:00").toISOString(),
    );
  });

  test("Saturday closes at 13:30 and Sunday is closed", () => {
    expect(addBusinessMinutes(nairobi("2026-11-21T12:30:00"), 120).toISOString()).toBe(
      nairobi("2026-11-23T09:00:00").toISOString(),
    );
    expect(addBusinessMinutes(nairobi("2026-11-22T10:00:00"), 120).toISOString()).toBe(
      nairobi("2026-11-23T10:00:00").toISOString(),
    );
  });

  test("measures waiting time in business minutes only", () => {
    expect(businessMinutesBetween(nairobi("2026-11-21T13:00:00"), nairobi("2026-11-23T08:45:00"))).toBe(75);
    expect(businessMinutesBetween(nairobi("2026-11-23T10:00:00"), nairobi("2026-11-23T09:00:00"))).toBe(0);
  });

  test("knows when the office is open", () => {
    expect(isWithinBusinessHours(nairobi("2026-11-23T08:00:00"))).toBe(true);
    expect(isWithinBusinessHours(nairobi("2026-11-23T17:00:00"))).toBe(false);
    expect(isWithinBusinessHours(nairobi("2026-11-21T13:29:00"))).toBe(true);
    expect(isWithinBusinessHours(nairobi("2026-11-22T11:00:00"))).toBe(false);
  });
});
