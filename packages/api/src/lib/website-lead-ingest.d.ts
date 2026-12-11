import { type LeadScreening } from "./lead-screening";
export type WebsiteLeadInput = {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    service?: string;
    serviceName?: string;
    budget?: string;
    message?: string;
    plan?: string;
    planPrice?: string;
    source: "contact" | "chat";
    attribution?: {
        channel?: string;
        source?: string;
        medium?: string;
        campaign?: string;
        term?: string;
        landing?: string;
        referrer?: string;
        firstChannel?: string;
        firstSource?: string;
    };
};
export declare function normalizeCompanyName(name: string): string;
export declare function ingestWebsiteLead(input: WebsiteLeadInput): Promise<{
    ok: true;
    contactId: string;
    dealId: string | null;
    serviceLabel: string;
    budgetLabel: string | null;
    companyName: string | null;
    ownerId: string;
    existingCustomer: boolean;
}>;
export type HeldLeadRecord = {
    screening: LeadScreening & {
        override?: "approved";
        reviewedBy?: string;
        reviewedAt?: string;
    };
    heldLead?: WebsiteLeadInput;
    repeatSubmissions?: number;
};
/**
 * Keep a lead that screening flagged out of the sales pipeline. It becomes a hidden contact in
 * the "Needs review" state with the original enquiry stored, so staff can approve it (which then
 * creates the company and deal as normal) or mark it as spam. No deal, no assignment, no reply.
 */
export declare function holdWebsiteLead(input: WebsiteLeadInput, screening: LeadScreening): Promise<{
    ok: true;
    contactId: string;
    newlyHeld: boolean;
    serviceLabel: string;
}>;
