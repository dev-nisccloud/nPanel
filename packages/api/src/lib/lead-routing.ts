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
export function pipelineKeyForLead(input: LeadRoutingInput): ServicePipelineKey {
  const name = (input.serviceName ?? "").toLowerCase();

  if (name) {
    if (/\benterprise\b/.test(name)) return "enterprise";
    if (/\b(mail|e-?mail|microsoft 365|google workspace)\b/.test(name)) return "email";
    if (/\b(custom software|software|app|apps|system)\b/.test(name)) return "software";
    if (/\b(hosting|domain|domains|vps|vds|server|servers|cloud|wordpress|licen[cs]e|cpanel|plesk)\b/.test(name)) {
      return "hosting";
    }
    if (/\b(website|web design|online store|e-?commerce|brand|branding|logo|design)\b/.test(name)) {
      return "websites";
    }
    if (/\b(seo|search|discover|social|outreach|marketing|ads|advertising|automation|zepo|content)\b/.test(name)) {
      return "managed";
    }
    if (/\b(several|not sure|multiple)\b/.test(name)) return "general";
  }

  switch ((input.service ?? "").trim()) {
    case "create":
      return "websites";
    case "software":
      return "software";
    case "launch":
      return "hosting";
    case "market":
    case "automate":
      return "managed";
    default:
      return "general";
  }
}
