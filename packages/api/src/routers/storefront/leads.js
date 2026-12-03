import { z } from "zod";
import { notifyStaffOfLead } from "../../lib/lead-notifications";
import { screenWebsiteLead } from "../../lib/lead-screening";
import { assertTurnstile } from "../../lib/turnstile";
import { holdWebsiteLead, ingestWebsiteLead } from "../../lib/website-lead-ingest";
import { publicProcedure, router } from "../../trpc";
const submitLeadSchema = z.object({
    name: z.string().trim().min(2).max(200),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().max(40).optional(),
    company: z.string().trim().max(200).optional(),
    service: z.string().trim().max(80).optional(),
    serviceName: z.string().trim().max(200).optional(),
    budget: z.string().trim().max(40).optional(),
    message: z.string().trim().max(5000).optional(),
    plan: z.string().trim().max(200).optional(),
    planPrice: z.string().trim().max(40).optional(),
    source: z.enum(["contact", "chat"]).default("contact"),
    /** How the visitor arrived. No contact details. Stored on the deal so staff can see Google Ads, search, or direct. */
    attribution: z
        .object({
        channel: z.string().trim().max(40).optional(),
        source: z.string().trim().max(120).optional(),
        medium: z.string().trim().max(80).optional(),
        campaign: z.string().trim().max(160).optional(),
        term: z.string().trim().max(160).optional(),
        landing: z.string().trim().max(300).optional(),
        referrer: z.string().trim().max(200).optional(),
        firstChannel: z.string().trim().max(40).optional(),
        firstSource: z.string().trim().max(120).optional(),
    })
        .optional(),
    /** Milliseconds from page load to submit, added by the website. Used only for screening. */
    elapsedMs: z.number().int().min(0).max(86_400_000).optional(),
    captchaToken: z.string().max(4096).optional(),
});
export const storefrontLeadsRouter = router({
    submit: publicProcedure.input(submitLeadSchema).mutation(async ({ ctx, input }) => {
        const { elapsedMs, captchaToken, ...lead } = input;
        await assertTurnstile(captchaToken, ctx.ipAddress);
        // Suspicious leads are held for staff review instead of entering the pipeline. The visitor
        // always gets the same response, so a sender cannot tell whether they were flagged.
        const screening = await screenWebsiteLead({
            email: lead.email,
            message: lead.message,
            elapsedMs,
        }).catch(() => null);
        if (screening?.verdict === "review") {
            const held = await holdWebsiteLead(lead, screening);
            if (held.newlyHeld) {
                void notifyStaffOfLead({
                    kind: "held",
                    leadName: lead.name,
                    service: held.serviceLabel,
                    form: lead.source,
                    link: "/hq/crm/lead-review",
                });
            }
            return { ok: true };
        }
        const created = await ingestWebsiteLead(lead);
        if (created.dealId) {
            void notifyStaffOfLead({
                kind: "new",
                leadName: lead.name,
                company: created.companyName,
                service: created.serviceLabel,
                budget: created.budgetLabel,
                form: lead.source,
                existingCustomer: created.existingCustomer,
                link: `/hq/crm/deals/${created.dealId}`,
            });
        }
        return { ok: true };
    }),
});
