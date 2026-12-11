import { describe, expect, test } from "bun:test";
import {
  advanceSchedule,
  decideRun,
  firstRunAt,
  isValidTimezone,
  retryDelayMs,
  zonedTime,
} from "./workflow-rules";

const nairobi = { cadence: "weekly" as const, timezone: "Africa/Nairobi", runHour: 6 };

describe("workflow timing", () => {
  test("zonedTime converts a local hour to UTC", () => {
    expect(zonedTime({ year: 2026, month: 11, day: 7 }, 6, "Africa/Nairobi").toISOString()).toBe("2026-12-07T03:00:00.000Z");
    expect(zonedTime({ year: 2026, month: 6, day: 1 }, 9, "Europe/London").toISOString()).toBe("2026-07-01T08:00:00.000Z");
    expect(zonedTime({ year: 2026, month: 0, day: 1 }, 9, "Europe/London").toISOString()).toBe("2026-01-01T09:00:00.000Z");
  });

  test("first run is today's run hour when it has not passed, otherwise tomorrow", () => {
    expect(firstRunAt(nairobi, new Date("2026-12-04T02:00:00Z")).toISOString()).toBe("2026-12-04T03:00:00.000Z");
    expect(firstRunAt(nairobi, new Date("2026-12-04T03:00:00Z")).toISOString()).toBe("2026-12-05T03:00:00.000Z");
  });

  test("advance moves one period when on time", () => {
    const slot = new Date("2026-12-04T03:00:00Z");
    const r = advanceSchedule(nairobi, slot, new Date("2026-12-04T03:01:00Z"));
    expect(r.nextRunAt.toISOString()).toBe("2026-12-11T03:00:00.000Z");
    expect(r.missed).toBe(0);
  });

  test("missed slots are skipped, not replayed", () => {
    const daily = { ...nairobi, cadence: "daily" as const };
    const r = advanceSchedule(daily, new Date("2026-12-01T03:00:00Z"), new Date("2026-12-04T05:00:00Z"));
    expect(r.nextRunAt.toISOString()).toBe("2026-12-05T03:00:00.000Z");
    expect(r.missed).toBe(3);
  });

  test("monthly keeps the anchor day and clamps short months", () => {
    const monthly = { ...nairobi, cadence: "monthly" as const };
    const r = advanceSchedule(monthly, new Date("2027-01-31T03:00:00Z"), new Date("2027-01-31T04:00:00Z"));
    expect(r.nextRunAt.toISOString()).toBe("2027-02-28T03:00:00.000Z");
  });

  test("daylight saving keeps the local hour", () => {
    const london = { cadence: "weekly" as const, timezone: "Europe/London", runHour: 9 };
    const r = advanceSchedule(london, new Date("2026-03-25T09:00:00Z"), new Date("2026-03-25T10:00:00Z"));
    expect(r.nextRunAt.toISOString()).toBe("2026-04-01T08:00:00.000Z");
  });

  test("timezone validation and retry backoff", () => {
    expect(isValidTimezone("Africa/Nairobi")).toBe(true);
    expect(isValidTimezone("Mars/Base")).toBe(false);
    expect(retryDelayMs(1)).toBe(5 * 60_000);
    expect(retryDelayMs(3)).toBe(20 * 60_000);
    expect(retryDelayMs(10)).toBe(60 * 60_000);
  });
});

describe("decideRun", () => {
  const ok = {
    scheduleStatus: "active",
    projectAvailable: true,
    requesterPermitted: true,
    planActive: true,
    creditsAvailable: true,
    budgetAvailable: true,
  };
  test("runs only when everything holds", () => {
    expect(decideRun(ok)).toEqual({ run: true });
  });
  test("paused schedule cancels the run", () => {
    expect(decideRun({ ...ok, scheduleStatus: "paused" })).toMatchObject({ run: false, status: "cancelled" });
  });
  test("revoked permission pauses the schedule", () => {
    expect(decideRun({ ...ok, requesterPermitted: false })).toMatchObject({ reason: "permission_revoked", schedule: "pause" });
  });
  test("no plan pauses; exhausted credits skip but keep the schedule", () => {
    expect(decideRun({ ...ok, planActive: false })).toMatchObject({ reason: "plan_inactive", schedule: "pause" });
    expect(decideRun({ ...ok, creditsAvailable: false })).toMatchObject({ reason: "credits_exhausted", schedule: "keep" });
  });
  test("missing project cancels the schedule", () => {
    expect(decideRun({ ...ok, projectAvailable: false })).toMatchObject({ schedule: "cancel" });
  });
});
