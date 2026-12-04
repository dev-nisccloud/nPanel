/**
 * Review queue for website leads that screening held back.
 *
 * Staff either approve a lead (it then enters its service pipeline exactly like a clean
 * lead) or mark it as spam. A decision also protects later leads: an approved sender is not
 * screened again, and a spam sender or domain raises the score of the next lead from it.
 */
import { TRPCError } from "@trpc/server";
import { count, db, desc, eq, inArray } from "@npanel/db";
import { crmContact } from "@npanel/db/schema";
import { z } from "zod";
import { LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM } from "../../lib/lead-screening";
import { ingestWebsiteLead, } from "../../lib/website-lead-ingest";
import { protectedProcedure, router } from "../../trpc";
import { getAuthenticatedUser } from "./lib/permissions";
const queueSchema = z.enum([LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM]);
function heldRecord(customFields) {
    return customFields && typeof customFields === "object" ? customFields : {};
}
async function loadHeldContact(contactId) {
    const [contact] = await db
        .select({
        id: crmContact.id,
        leadStatus: crmContact.leadStatus,
        customFields: crmContact.customFields,
    })
        .from(crmContact)
        .where(eq(crmContact.id, contactId))
        .limit(1);
    if (!contact || (contact.leadStatus !== LEAD_STATUS_REVIEW && contact.leadStatus !== LEAD_STATUS_SPAM)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "This lead is no longer in the review queue." });
    }
    return contact;
}
export const leadReviewRouter = router({
    counts: protectedProcedure.query(async ({ ctx }) => {
        getAuthenticatedUser(ctx);
        const rows = await db
            .select({ status: crmContact.leadStatus, total: count() })
            .from(crmContact)
            .where(inArray(crmContact.leadStatus, [LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM]))
            .groupBy(crmContact.leadStatus);
        const get = (status) => Number(rows.find((r) => r.status === status)?.total ?? 0);
        return { review: get(LEAD_STATUS_REVIEW), spam: get(LEAD_STATUS_SPAM) };
    }),
    list: protectedProcedure
        .input(z.object({ status: queueSchema.default(LEAD_STATUS_REVIEW) }))
        .query(async ({ ctx, input }) => {
        getAuthenticatedUser(ctx);
        const rows = await db
            .select({
            id: crmContact.id,
            fullName: crmContact.fullName,
            email: crmContact.email,
            phone: crmContact.phone,
            createdAt: crmContact.createdAt,
            updatedAt: crmContact.updatedAt,
            customFields: crmContact.customFields,
        })
            .from(crmContact)
            .where(eq(crmContact.leadStatus, input.status))
            .orderBy(desc(crmContact.updatedAt))
            .limit(100);
        return rows.map((row) => {
            const record = heldRecord(row.customFields);
            const held = record.heldLead;
            return {
                id: row.id,
                fullName: row.fullName,
                email: row.email,
                phone: row.phone,
                receivedAt: row.updatedAt ?? row.createdAt,
                score: record.screening?.score ?? 0,
                reasons: record.screening?.reasons ?? [],
                domainAgeDays: record.screening?.domainAgeDays ?? null,
                repeatSubmissions: record.repeatSubmissions ?? 0,
                company: held?.company ?? null,
                service: held?.serviceName ?? held?.service ?? null,
                budget: held?.budget ?? null,
                message: held?.message ?? null,
                channel: held?.attribution?.channel ?? null,
                canApprove: Boolean(held),
            };
        });
    }),
    /** Treat a held lead as genuine: create its company and deal and stop screening this sender. */
    approve: protectedProcedure
        .input(z.object({ contactId: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const staff = getAuthenticatedUser(ctx);
        const contact = await loadHeldContact(input.contactId);
        const record = heldRecord(contact.customFields);
        const held = record.heldLead;
        if (!held) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "The original enquiry was not saved for this lead, so it cannot be approved here.",
            });
        }
        await ingestWebsiteLead(held);
        const { heldLead: _heldLead, ...rest } = record;
        await db
            .update(crmContact)
            .set({
            leadStatus: "New",
            isActive: true,
            customFields: {
                ...rest,
                screening: {
                    ...(record.screening ?? {}),
                    override: "approved",
                    reviewedBy: staff.id,
                    reviewedAt: new Date().toISOString(),
                },
            },
            updatedAt: new Date(),
        })
            .where(eq(crmContact.id, contact.id));
        return { success: true };
    }),
    markSpam: protectedProcedure
        .input(z.object({ contactId: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const staff = getAuthenticatedUser(ctx);
        const contact = await loadHeldContact(input.contactId);
        const record = heldRecord(contact.customFields);
        await db
            .update(crmContact)
            .set({
            leadStatus: LEAD_STATUS_SPAM,
            isActive: false,
            customFields: {
                ...record,
                screening: {
                    ...(record.screening ?? {}),
                    reviewedBy: staff.id,
                    reviewedAt: new Date().toISOString(),
                },
            },
            updatedAt: new Date(),
        })
            .where(eq(crmContact.id, contact.id));
        return { success: true };
    }),
});
