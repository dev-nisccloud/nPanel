import { describe, expect, test } from "bun:test";
import { canAccessSeoSuiteProject, isSeoSuiteAgencyRole } from "./seo-suite-access";

describe("canAccessSeoSuiteProject", () => {
  const customer = { id: "u1", role: "USER", teamIds: ["team-a"] };

  test("agency roles can open any project", () => {
    for (const role of ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"]) {
      expect(isSeoSuiteAgencyRole(role)).toBe(true);
      expect(canAccessSeoSuiteProject({ id: "s", role, teamIds: [] }, { teamId: "team-z" })).toBe(true);
      expect(canAccessSeoSuiteProject({ id: "s", role, teamIds: [] }, { teamId: null })).toBe(true);
    }
  });

  test("customers can open projects of their own team", () => {
    expect(canAccessSeoSuiteProject(customer, { teamId: "team-a" })).toBe(true);
  });

  test("customers cannot open another team's project", () => {
    expect(canAccessSeoSuiteProject(customer, { teamId: "team-b" })).toBe(false);
  });

  test("projects without a team are staff-only", () => {
    expect(canAccessSeoSuiteProject(customer, { teamId: null })).toBe(false);
  });
});
