/**
 * Decides which stored alert rules should fire, from data already collected. It does not call a
 * vendor. A rule fires on a change (a drop, a fall under the line, a first empty result), so a
 * later check with the same numbers produces nothing.
 *
 * Defaults, used when a rule has no config: a keyword falls 5 or more places, referring domains
 * fall at all, an audit score falls by 10 or more or goes under 50, AI mentions fall at all.
 */
export type AlertRuleInput = {
    id: string;
    name: string;
    ruleType: string;
    enabled: boolean;
    config: unknown;
};
export type RankPoint = {
    keywordId: string;
    keyword: string;
    /** Latest position. Null means the keyword was checked and was not in the results. */
    latest: number | null;
    previous: number | null;
};
export type CountPoint = {
    latest: number | null;
    previous: number | null;
};
export type AlertFacts = {
    ranks: RankPoint[];
    audit: CountPoint | null;
    /** Referring domains from the two latest backlink summaries. */
    backlinks: CountPoint | null;
    /** Mention counts from the two latest AI visibility snapshots. Null latest means the payload was not readable. */
    mentions: CountPoint | null;
};
export type AlertDraft = {
    ruleId: string;
    /** Stable per subject, so a repeat of the same change is not stored again. */
    subject: string;
    /** The change itself. A recovery followed by the same fall has a different signature. */
    signature: string;
    title: string;
    message: string;
    severity: "warning" | "critical";
};
/** Referring domains in a stored backlink summary. Null when the summary has no such number. */
export declare function referringDomainCount(summary: unknown): number | null;
/** One draft per rule per subject. Disabled rules and unknown types produce nothing. */
export declare function evaluateAlertRules(rules: AlertRuleInput[], facts: AlertFacts): AlertDraft[];
