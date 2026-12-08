import { describe, expect, test } from "bun:test";
import { evaluateAlertRules, referringDomainCount, type AlertFacts, type AlertRuleInput } from "./seo-alert-rules";

const rule = (ruleType: string, config: Record<string, unknown> = {}): AlertRuleInput => ({
  id: ruleType,
  name: ruleType,
  ruleType,
  enabled: true,
  config,
});

const quiet: AlertFacts = { ranks: [], audit: null, backlinks: null, mentions: null };

describe("evaluateAlertRules", () => {
  test("a keyword falling 5 or more places alerts, a smaller move does not", () => {
    const facts: AlertFacts = {
      ...quiet,
      ranks: [
        { keywordId: "k1", keyword: "plumber nairobi", latest: 14, previous: 3 },
        { keywordId: "k2", keyword: "leak repair", latest: 5, previous: 3 },
      ],
    };
    const drafts = evaluateAlertRules([rule("rank_drop")], facts);
    expect(drafts.map((d) => d.subject)).toEqual(["rank:k1"]);
    expect(drafts[0]!.message).toContain("position 3 to 14");
    expect(drafts[0]!.severity).toBe("critical");
  });

  test("dropping out of the results alerts, and a first check does not", () => {
    const facts: AlertFacts = {
      ...quiet,
      ranks: [
        { keywordId: "k1", keyword: "plumber nairobi", latest: null, previous: 4 },
        { keywordId: "k2", keyword: "leak repair", latest: 4, previous: null },
      ],
    };
    const drafts = evaluateAlertRules([rule("rank_drop")], facts);
    expect(drafts).toHaveLength(1);
    expect(drafts[0]!.title).toContain("No longer ranking");
  });

  test("an audit alerts on a drop of 10 or a fall under 50, not while it stays there", () => {
    expect(evaluateAlertRules([rule("audit_score")], { ...quiet, audit: { latest: 60, previous: 80 } })[0]!.message).toContain("80 to 60");
    expect(evaluateAlertRules([rule("audit_score")], { ...quiet, audit: { latest: 48, previous: 55 } })).toHaveLength(1);
    expect(evaluateAlertRules([rule("audit_score")], { ...quiet, audit: { latest: 47, previous: 48 } })).toHaveLength(0);
    expect(evaluateAlertRules([rule("audit_score")], { ...quiet, audit: { latest: 40, previous: null } })[0]!.message).toContain("below 50");
  });

  test("referring domains alert only when they fall", () => {
    expect(evaluateAlertRules([rule("backlink_loss")], { ...quiet, backlinks: { latest: 8, previous: 12 } })[0]!.message).toContain("12 to 8");
    expect(evaluateAlertRules([rule("backlink_loss")], { ...quiet, backlinks: { latest: 12, previous: 8 } })).toHaveLength(0);
    expect(evaluateAlertRules([rule("backlink_loss")], { ...quiet, backlinks: { latest: 12, previous: null } })).toHaveLength(0);
  });

  test("AI mentions alert on a fall or a first empty check, not on an unreadable payload", () => {
    expect(evaluateAlertRules([rule("ai_mention")], { ...quiet, mentions: { latest: 0, previous: 4 } })[0]!.title).toBe("Not found in AI answers");
    expect(evaluateAlertRules([rule("ai_mention")], { ...quiet, mentions: { latest: 0, previous: null } })).toHaveLength(1);
    expect(evaluateAlertRules([rule("ai_mention")], { ...quiet, mentions: { latest: 0, previous: 0 } })).toHaveLength(0);
    expect(evaluateAlertRules([rule("ai_mention")], { ...quiet, mentions: { latest: null, previous: 4 } })).toHaveLength(0);
  });

  test("a disabled rule and an unknown type produce nothing", () => {
    const facts: AlertFacts = { ...quiet, ranks: [{ keywordId: "k1", keyword: "plumber nairobi", latest: 20, previous: 1 }] };
    expect(evaluateAlertRules([{ ...rule("rank_drop"), enabled: false }], facts)).toHaveLength(0);
    expect(evaluateAlertRules([rule("something_else")], facts)).toHaveLength(0);
  });

  test("a rule config replaces the default threshold", () => {
    const facts: AlertFacts = { ...quiet, ranks: [{ keywordId: "k1", keyword: "plumber nairobi", latest: 4, previous: 2 }] };
    expect(evaluateAlertRules([rule("rank_drop", { positions: 2 })], facts)).toHaveLength(1);
  });
});

describe("referringDomainCount", () => {
  test("reads the count from a stored summary", () => {
    expect(referringDomainCount({ items: [{ referring_domains: 12, backlinks: 40 }] })).toBe(12);
    expect(referringDomainCount({ referring_domains: 3 })).toBe(3);
    expect(referringDomainCount({ items: [{}] })).toBeNull();
    expect(referringDomainCount(null)).toBeNull();
  });
});
