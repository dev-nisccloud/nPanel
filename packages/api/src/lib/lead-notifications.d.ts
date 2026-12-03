export type LeadNotice = {
    kind: "new" | "held";
    leadName: string;
    company?: string | null;
    service: string;
    budget?: string | null;
    form: "contact" | "chat";
    existingCustomer?: boolean;
    /** Path inside nPanel, e.g. /hq/crm/inbox?lead=... */
    link: string;
};
/**
 * Tell CRM staff about a website lead: a bell notification for everyone with CRM contacts access,
 * plus an email for leads that went straight into the pipeline. Held leads only get the bell.
 * Never throws; a failed notification must not fail the visitor's submission.
 */
export declare function notifyStaffOfLead(notice: LeadNotice): Promise<void>;
