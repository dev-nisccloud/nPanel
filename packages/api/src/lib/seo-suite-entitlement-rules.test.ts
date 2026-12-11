import { describe, expect, test } from "bun:test";
import {
  billingPeriodStart,
  hasCreditsFor,
  parseUsageLimit,
  SEO_SUITE_CUSTOMER_PROCEDURES,
  SEO_SUITE_DATA_CREDIT_COSTS,
  seoSuiteProcedureName,
} from "./seo-suite-entitlement-rules";

describe("billingPeriodStart", () => {
  test("uses the monthly anniversary of the subscription date", () => {
    const anchor = new Date("2026-03-15T08:00:00Z");
    expect(billingPeriodStart(anchor, new Date("2026-11-20T00:00:00Z")).toISOString()).toBe(
      "2026-11-15T08:00:00.000Z",
    );
    expect(billingPeriodStart(anchor, new Date("2026-11-10T00:00:00Z")).toISOString()).toBe(
      "2026-10-15T08:00:00.000Z",
    );
  });

  test("clamps anniversaries on short months and wraps the year", () => {
    const anchor = new Date("2026-01-31T00:00:00Z");
    expect(billingPeriodStart(anchor, new Date("2026-02-28T12:00:00Z")).toISOString()).toBe(
      "2026-02-28T00:00:00.000Z",
    );
    expect(billingPeriodStart(new Date("2025-12-20T00:00:00Z"), new Date("2027-01-05T00:00:00Z")).toISOString()).toBe(
      "2026-12-20T00:00:00.000Z",
    );
  });

  test("falls back to the calendar month without a subscription date", () => {
    expect(billingPeriodStart(null, new Date("2026-11-29T10:00:00Z")).toISOString()).toBe(
      "2026-11-01T00:00:00.000Z",
    );
  });
});

describe("parseUsageLimit and hasCreditsFor", () => {
  test("missing or invalid limits grant nothing, unlimited is null", () => {
    expect(parseUsageLimit(undefined)).toBe(0);
    expect(parseUsageLimit("abc")).toBe(0);
    expect(parseUsageLimit("-5")).toBe(0);
    expect(parseUsageLimit("Unlimited")).toBeNull();
    expect(parseUsageLimit("75")).toBe(75);
  });

  test("checks the allowance including the new cost", () => {
    expect(hasCreditsFor(10, 8, 2)).toBe(true);
    expect(hasCreditsFor(10, 9, 2)).toBe(false);
    expect(hasCreditsFor(0, 0, 1)).toBe(false);
    expect(hasCreditsFor(null, 1_000_000, 10)).toBe(true);
  });
});

describe("customer procedures", () => {
  test("every paid procedure is customer-allowed and costs at least one credit", () => {
    for (const [name, cost] of Object.entries(SEO_SUITE_DATA_CREDIT_COSTS)) {
      expect(SEO_SUITE_CUSTOMER_PROCEDURES.has(name)).toBe(true);
      expect(cost).toBeGreaterThan(0);
    }
  });

  test("budgets, vendor usage and recommendation generation stay staff-only", () => {
    for (const name of ["usageSummary", "updateBudgetAlert", "credentialsStatus", "generateRecommendations", "trackPage"]) {
      expect(SEO_SUITE_CUSTOMER_PROCEDURES.has(name)).toBe(false);
    }
  });

  test("automation procedures are customer-allowed and never charge in the router", () => {
    for (const name of ["seoWorkspaceOverview", "upsertWorkflowSchedule", "setWorkflowScheduleState", "runWorkflowNow", "listSeoFixes", "decideSeoFix", "editSeoFixProposal"]) {
      expect(SEO_SUITE_CUSTOMER_PROCEDURES.has(name)).toBe(true);
      expect(SEO_SUITE_DATA_CREDIT_COSTS[name]).toBeUndefined();
    }
  });

  test("a customer can turn their own alert rules on and off at no charge", () => {
    expect(SEO_SUITE_CUSTOMER_PROCEDURES.has("setAlertRuleEnabled")).toBe(true);
    expect(SEO_SUITE_DATA_CREDIT_COSTS.setAlertRuleEnabled).toBeUndefined();
  });

  test("strips the router prefix", () => {
    expect(seoSuiteProcedureName("seoSuite.listProjects")).toBe("listProjects");
  });
});
