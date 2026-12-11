/**
 * Pure scoring for website leads (no database or network).
 * Screening for website leads, run before a lead reaches the sales pipeline.
 *
 * A lead is "clean" (normal pipeline) or "review" (held in the staff-only Review queue, no deal,
 * no assignment). Nothing is ever dropped. Signals are things we can check ourselves: how new the
 * sender's domain is (RDAP), whether it can receive mail (DNS), the message text, browser timing,
 * and earlier staff decisions about the same sender or domain. No outside reputation service.
 */
/** Score at or above which a lead is held for review. */
export declare const REVIEW_THRESHOLD = 40;
export declare const LEAD_STATUS_REVIEW = "Needs review";
export declare const LEAD_STATUS_SPAM = "Spam";
export type LeadSignal = {
    code: string;
    points: number;
    label: string;
};
export type LeadScreening = {
    score: number;
    verdict: "clean" | "review";
    reasons: LeadSignal[];
    domain: string | null;
    domainAgeDays: number | null;
    checkedAt: string;
};
export type LeadScreeningFacts = {
    email: string;
    message: string;
    /** Milliseconds from page load to submit, as reported by the website. Null when not sent. */
    elapsedMs: number | null;
    /** Days since the sender's domain was registered. Null when unknown or a free mail provider. */
    domainAgeDays: number | null;
    /** True when we resolved DNS and found no mail or address records. */
    domainCannotReceiveMail: boolean;
    /** Staff already marked this exact email as spam. */
    senderMarkedSpam: boolean;
    /** Staff already marked another contact on this domain as spam. */
    domainMarkedSpam: boolean;
};
export declare function emailDomain(email: string): string | null;
/** example.co.ke -> example.co.ke, mail.example.com -> example.com */
export declare function registrableDomain(domain: string): string;
export declare function isFreeMailDomain(domain: string): boolean;
/** Pure scoring. Kept free of I/O so it is easy to reason about and test. */
export declare function scoreLead(facts: LeadScreeningFacts): LeadScreening;
export declare const HELD_LEAD_STATUSES: readonly ["Needs review", "Spam"];
