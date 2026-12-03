import type { ServicePipelineKey } from "@npanel/db/crm/website-leads";
export type LeadRoutingInput = {
    service?: string | null;
    serviceName?: string | null;
    source?: "contact" | "chat";
};
/**
 * Pick the service pipeline for a website lead. The plan or offer name is more specific than the
 * service dropdown (plan links used to send "market" for every plan), so it is checked first.
 */
export declare function pipelineKeyForLead(input: LeadRoutingInput): ServicePipelineKey;
