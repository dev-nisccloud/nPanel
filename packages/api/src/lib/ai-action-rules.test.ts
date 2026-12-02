import { describe, expect, test } from "bun:test";
import {
  AI_ACTION_STATUSES,
  allowanceEnforcementMode,
  approvalExpiry,
  canTransitionAiAction,
  checkDailyCap,
  checkRecipientCap,
  checkSendingAllowance,
  contentDigest,
  decideApproval,
  decideCampaignSend,
  effectivePolicyMode,
  isAiActionType,
  isExpired,
  isTerminalAiActionStatus,
  outreachOutcome,
  parsePolicyMode,
  scopeHash,
  type CampaignSendScope,
} from "./ai-action-rules";
import { AI_ACTION_REGISTRY, getOperationalAction } from "./ai-action-registry";
import { apiKeyAllowsPath, isApiKeyBlockedPath } from "./api-key-policy";

const baseScope: CampaignSendScope = {
  campaignId: "c1",
  teamId: "t1",
  subject: "Hello",
  fromEmail: "news@example.com",
  fromName: "News",
  replyTo: null,
  domainId: "d1",
  contentDigest: contentDigest("<p>Hi</p>", null),
  scheduledAt: null,
  recipientCount: 2,
  recipientsDigest: "abc",
};

const zero = { queued: 0, sending: 0, sent: 0, failed: 0, uncertain: 0, suppressed: 0 };

describe("lifecycle", () => {
  test("happy path transitions are allowed", () => {
    expect(canTransitionAiAction("awaiting_approval", "approved")).toBe(true);
    expect(canTransitionAiAction("approved", "queued")).toBe(true);
    expect(canTransitionAiAction("queued", "executing")).toBe(true);
    expect(canTransitionAiAction("executing", "succeeded")).toBe(true);
    expect(canTransitionAiAction("executing", "requires_reconciliation")).toBe(true);
    expect(canTransitionAiAction("requires_reconciliation", "succeeded")).toBe(true);
  });

  test("invalid transitions are refused", () => {
    expect(canTransitionAiAction("awaiting_approval", "queued")).toBe(false);
    expect(canTransitionAiAction("awaiting_approval", "succeeded")).toBe(false);
    expect(canTransitionAiAction("rejected", "approved")).toBe(false);
    expect(canTransitionAiAction("succeeded", "queued")).toBe(false);
    expect(canTransitionAiAction("executing", "cancelled")).toBe(false);
    expect(canTransitionAiAction("expired", "approved")).toBe(false);
    expect(canTransitionAiAction("bogus", "approved")).toBe(false);
  });

  test("terminal statuses have no exits", () => {
    for (const s of ["succeeded", "failed", "rejected", "cancelled", "expired"]) {
      expect(isTerminalAiActionStatus(s)).toBe(true);
      for (const t of AI_ACTION_STATUSES) expect(canTransitionAiAction(s, t)).toBe(false);
    }
  });

  test("only operational types are runnable", () => {
    expect(isAiActionType("outreach.campaign.send")).toBe(true);
    expect(isAiActionType("seo.audit.run")).toBe(false);
    expect(getOperationalAction("outreach.campaign.send")?.operational).toBe(true);
    expect(getOperationalAction("wordpress.change.apply")).toBeNull();
    expect(getOperationalAction("dns.record.update")).toBeNull();
    const operational = Object.values(AI_ACTION_REGISTRY).filter((d) => d.operational).map((d) => d.type);
    expect(operational).toEqual(["outreach.campaign.send"]);
    expect(Object.keys(AI_ACTION_REGISTRY).some((t) => /^(infra|dns|billing|payment|ads)\./.test(t))).toBe(false);
  });
});

describe("policy", () => {
  test("no row is manual; unknown values fail closed; autopilot enforces approval", () => {
    expect(parsePolicyMode(null)).toBe("manual");
    expect(parsePolicyMode("weird")).toBe("suspended");
    expect(effectivePolicyMode("autopilot")).toBe("approval");
  });

  test("manual mode keeps self-service sending on every path", () => {
    for (const channel of ["manual", "approved_action", "worker"] as const) {
      expect(decideCampaignSend({ mode: "manual", channel }).allowed).toBe(true);
    }
  });

  test("approval modes block the manual Send button and unapproved worker runs", () => {
    for (const mode of ["approval", "separation_of_duties", "autopilot"] as const) {
      expect(decideCampaignSend({ mode, channel: "manual" })).toMatchObject({ allowed: false, code: "APPROVAL_REQUIRED" });
      expect(decideCampaignSend({ mode, channel: "worker", hasValidApproval: false })).toMatchObject({ allowed: false });
      expect(decideCampaignSend({ mode, channel: "worker", hasValidApproval: true }).allowed).toBe(true);
      expect(decideCampaignSend({ mode, channel: "approved_action" }).allowed).toBe(true);
    }
  });

  test("suspended blocks everything, including approvals", () => {
    for (const channel of ["manual", "approved_action", "worker"] as const) {
      expect(decideCampaignSend({ mode: "suspended", channel, hasValidApproval: true }).allowed).toBe(false);
    }
    expect(decideApproval({ mode: "suspended", requesterId: "a", approverId: "b" }).allowed).toBe(false);
  });

  test("separation of duties rejects the requester and the campaign creator", () => {
    const base = { mode: "separation_of_duties" as const, requesterId: "req", campaignCreatorId: "creator" };
    expect(decideApproval({ ...base, approverId: "req" })).toMatchObject({ allowed: false, code: "SEPARATION_OF_DUTIES" });
    expect(decideApproval({ ...base, approverId: "creator" }).allowed).toBe(false);
    expect(decideApproval({ ...base, approverId: "other" }).allowed).toBe(true);
    expect(decideApproval({ mode: "approval", requesterId: "req", approverId: "req" }).allowed).toBe(true);
  });
});

describe("approval scope", () => {
  test("hash is stable regardless of key order", () => {
    const reordered = Object.fromEntries(Object.entries(baseScope).reverse()) as CampaignSendScope;
    expect(scopeHash(reordered)).toBe(scopeHash(baseScope));
  });

  test("any material change invalidates the hash", () => {
    const h = scopeHash(baseScope);
    const changes: Partial<CampaignSendScope>[] = [
      { subject: "Hello!" },
      { fromEmail: "other@example.com" },
      { fromName: "Other" },
      { contentDigest: contentDigest("<p>Hi there</p>", null) },
      { scheduledAt: "2026-12-01T00:00:00.000Z" },
      { recipientCount: 3 },
      { recipientsDigest: "abd" },
      { teamId: "t2" },
      { domainId: "d2" },
    ];
    for (const change of changes) expect(scopeHash({ ...baseScope, ...change })).not.toBe(h);
  });

  test("expiry defaults to 72 hours and is clamped", () => {
    const now = new Date("2026-11-30T00:00:00Z");
    expect(approvalExpiry(now, null).toISOString()).toBe("2026-12-03T00:00:00.000Z");
    expect(approvalExpiry(now, 100000).getTime() - now.getTime()).toBe(14 * 24 * 3_600_000);
    expect(isExpired(new Date(now.getTime() - 1), now)).toBe(true);
    expect(isExpired(null, now)).toBe(false);
  });
});

describe("limits", () => {
  test("daily cap and recipient cap", () => {
    expect(checkDailyCap(4, 5).allowed).toBe(true);
    expect(checkDailyCap(5, 5).allowed).toBe(false);
    expect(checkDailyCap(500, null).allowed).toBe(true);
    expect(checkRecipientCap(1000, 1000).allowed).toBe(true);
    expect(checkRecipientCap(1001, 1000).allowed).toBe(false);
  });

  test("allowance counts used and in-flight mail", () => {
    expect(checkSendingAllowance({ limit: 10_000, used: 9_000, inFlight: 500, requested: 500 }).allowed).toBe(true);
    expect(checkSendingAllowance({ limit: 10_000, used: 9_000, inFlight: 500, requested: 501 })).toMatchObject({
      allowed: false,
      code: "ALLOWANCE_EXCEEDED",
    });
    expect(checkSendingAllowance({ limit: 0, used: 0, inFlight: 0, requested: 1 }).allowed).toBe(false);
    expect(checkSendingAllowance({ limit: null, used: 1e9, inFlight: 0, requested: 1 }).allowed).toBe(true);
  });

  test("allowance enforcement defaults to warn and fails closed on unknown values", () => {
    expect(allowanceEnforcementMode(undefined)).toBe("warn");
    expect(allowanceEnforcementMode("")).toBe("warn");
    expect(allowanceEnforcementMode(" Warn ")).toBe("warn");
    expect(allowanceEnforcementMode("enforce")).toBe("enforce");
    expect(allowanceEnforcementMode("off")).toBe("enforce");
    expect(allowanceEnforcementMode("enforced")).toBe("enforce");
  });
});

describe("outcome verification", () => {
  test("success needs provider evidence", () => {
    expect(outreachOutcome("SENT", { ...zero, sent: 10 }).status).toBe("succeeded");
    expect(outreachOutcome("SENT", zero).status).toBe("failed");
    expect(outreachOutcome("SENT", { ...zero, suppressed: 3 }).status).toBe("failed");
  });

  test("in-flight, uncertain, partial and cancelled outcomes", () => {
    expect(outreachOutcome("SCHEDULED", { ...zero, queued: 5 }).status).toBe("queued");
    expect(outreachOutcome("SENDING", { ...zero, queued: 5 }).status).toBe("queued");
    expect(outreachOutcome("SENDING", { ...zero, queued: 2, sent: 3 }).status).toBe("executing");
    expect(outreachOutcome("FAILED", { ...zero, sent: 3, uncertain: 1 }).status).toBe("requires_reconciliation");
    expect(outreachOutcome("FAILED", { ...zero, sent: 3, failed: 1 }).status).toBe("failed");
    expect(outreachOutcome("CANCELLED", { ...zero, queued: 5 }).status).toBe("cancelled");
  });
});

describe("API keys", () => {
  test("keys can never approve, run or change policy, even with a wildcard", () => {
    for (const path of ["aiActions.approve", "aiActions.reject", "aiActions.execute", "aiActions.setPolicy"]) {
      expect(isApiKeyBlockedPath(path)).toBe(true);
      expect(apiKeyAllowsPath(["*", path], path)).toBe(false);
    }
    expect(apiKeyAllowsPath(["aiActions.proposeCampaignSend"], "aiActions.proposeCampaignSend")).toBe(true);
  });
});
