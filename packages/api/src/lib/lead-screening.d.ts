/**
 * Gathers the facts about a website lead (domain age, mail records, earlier staff decisions)
 * and scores them with `scoreLead`. See lead-scoring.ts for the signals.
 */
import { type LeadScreening } from "./lead-scoring";
export { HELD_LEAD_STATUSES, LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM, REVIEW_THRESHOLD, type LeadScreening, } from "./lead-scoring";
export type ScreenWebsiteLeadInput = {
    email: string;
    message?: string;
    elapsedMs?: number | null;
};
export declare function screenWebsiteLead(input: ScreenWebsiteLeadInput): Promise<LeadScreening>;
