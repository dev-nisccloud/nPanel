import { TRPCError } from "@trpc/server";
import { and, db, eq, ilike, inArray, sql } from "@npanel/db";
import { ensureServicePipeline } from "@npanel/db/crm/website-leads";
import { crmCompany, crmContact, crmDeal, crmNote, crmTask, user } from "@npanel/db/schema";
import { nanoid } from "nanoid";
import { addBusinessMinutes } from "./business-hours";
import { FIRST_REPLY_TASK_KIND, findNpanelTeamForEmail, pickPipelineOwner, replyMinutesFor, } from "./crm-lead-workflow";
import { pipelineKeyForLead } from "./lead-routing";
import { LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM } from "./lead-screening";
const SERVICES = {
    create: "Brand & Web Design",
    launch: "Cloud Hosting",
    market: "Digital Marketing",
    automate: "Marketing Automation",
    full: "Full Growth Stack",
    custom: "Custom / Not sure yet",
    software: "Custom software",
};
const BUDGETS = {
    "under-50k": { label: "Under KES 50,000", amount: "25000.00" },
    "50k-150k": { label: "KES 50,000 – 150,000", amount: "100000.00" },
    "150k-500k": { label: "KES 150,000 – 500,000", amount: "325000.00" },
    "500k-plus": { label: "KES 500,000+", amount: "500000.00" },
    "not-sure": { label: "Not sure yet", amount: null },
    "under-400-usd": { label: "Under USD 400", amount: "25000.00" },
    "400-1200-usd": { label: "USD 400 – 1,200", amount: "100000.00" },
    "1200-4000-usd": { label: "USD 1,200 – 4,000", amount: "325000.00" },
    "4000-plus-usd": { label: "USD 4,000+", amount: "500000.00" },
};
const COMPANY_SUFFIX = /^(limited|ltd|llc|inc|incorporated|company|co|plc|corp|corporation)$/;
function storedAttribution(input) {
    const value = input.attribution;
    if (!value)
        return undefined;
    const entries = Object.entries(value).filter(([, item]) => typeof item === "string" && item.trim());
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}
function splitName(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] ?? name.trim();
    const lastName = parts.slice(1).join(" ") || "-";
    return { firstName, lastName, fullName: parts.join(" ") };
}
export function normalizeCompanyName(name) {
    const words = name
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (words[0] === "the" && words.length > 1)
        words.shift();
    while (words.length > 1 && COMPANY_SUFFIX.test(words[words.length - 1] ?? "")) {
        words.pop();
    }
    return words.join(" ");
}
function serviceLabel(input) {
    if (input.serviceName?.trim())
        return input.serviceName.trim();
    const service = input.service?.trim();
    if (!service)
        return input.source === "chat" ? "Website chat" : "Website enquiry";
    return SERVICES[service] ?? service;
}
function budgetInfo(budget) {
    const key = budget?.trim();
    if (!key)
        return { label: null, amount: null };
    return BUDGETS[key] ?? { label: key, amount: null };
}
async function agencyOwnerId() {
    const agencyUsers = await db
        .select({ id: user.id, role: user.role })
        .from(user)
        .where(inArray(user.role, ["AGENCY_SUPER_ADMIN", "AGENCY_ADMIN", "AGENCY_USER"]));
    const owner = agencyUsers.find((row) => row.role === "AGENCY_SUPER_ADMIN") ??
        agencyUsers.find((row) => row.role === "AGENCY_ADMIN") ??
        agencyUsers[0];
    if (!owner) {
        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Website leads are not configured yet.",
        });
    }
    return owner.id;
}
async function findSimilarCompany(database, name) {
    const normalized = normalizeCompanyName(name);
    const token = normalized.split(" ")[0]?.replace(/[%_\\]/g, "") ?? "";
    const needle = token.length >= 2 ? token : name.trim().replace(/[%_\\]/g, "");
    if (!needle)
        return null;
    const candidates = await database
        .select({
        id: crmCompany.id,
        name: crmCompany.name,
        phone: crmCompany.phone,
        email: crmCompany.email,
        isActive: crmCompany.isActive,
    })
        .from(crmCompany)
        .where(ilike(crmCompany.name, `%${needle}%`))
        .limit(40);
    const matches = candidates.filter((row) => normalizeCompanyName(row.name) === normalized);
    return matches.find((row) => row.isActive) ?? matches[0] ?? null;
}
function leadDetails(input, label, budgetLabel) {
    const message = input.message?.trim() || "";
    const planBits = [
        input.plan?.trim() ? `Plan: ${input.plan.trim()}` : null,
        input.planPrice?.trim() ? `Quoted price: KES ${input.planPrice.trim()}` : null,
    ].filter(Boolean);
    return [
        message,
        `Service: ${label}`,
        budgetLabel ? `Budget: ${budgetLabel}` : null,
        ...planBits,
        input.source === "chat" ? "Submitted from the website chat form." : "Submitted from the website contact form.",
    ]
        .filter(Boolean)
        .join("\n");
}
export async function ingestWebsiteLead(input) {
    const defaultOwnerId = await agencyOwnerId();
    const person = splitName(input.name);
    const email = input.email.trim().toLowerCase();
    const phone = input.phone?.trim() || null;
    const companyName = input.company?.trim() || "";
    const label = serviceLabel(input);
    const budget = budgetInfo(input.budget);
    const details = leadDetails(input, label, budget.label);
    const dealName = `${label} — ${companyName || person.fullName}`.slice(0, 180);
    const amount = budget.amount;
    return db.transaction(async (tx) => {
        const pipelineKey = pipelineKeyForLead(input);
        const pipeline = await ensureServicePipeline(tx, pipelineKey, defaultOwnerId);
        const ownerId = await pickPipelineOwner(tx, pipeline.pipelineId, pipeline.settings, defaultOwnerId);
        const npanel = await findNpanelTeamForEmail(tx, email);
        const expectedRevenue = amount && pipeline.probability > 0
            ? ((Number(amount) * pipeline.probability) / 100).toFixed(2)
            : null;
        let companyId = null;
        if (companyName) {
            const existingCompany = await findSimilarCompany(tx, companyName);
            if (existingCompany) {
                companyId = existingCompany.id;
                const patch = {
                    updatedAt: new Date(),
                };
                if (!existingCompany.phone && phone)
                    patch.phone = phone;
                if (!existingCompany.isActive)
                    patch.isActive = true;
                if (patch.phone || patch.isActive) {
                    await tx.update(crmCompany).set(patch).where(eq(crmCompany.id, existingCompany.id));
                }
            }
            else {
                companyId = nanoid();
                await tx.insert(crmCompany).values({
                    id: companyId,
                    name: companyName,
                    phone,
                    isActive: true,
                    customFields: {},
                    externalSystem: "website",
                    createdById: ownerId,
                    ownerId,
                });
            }
        }
        const [existingContact] = await tx
            .select({
            id: crmContact.id,
            phone: crmContact.phone,
            companyId: crmContact.companyId,
            leadSource: crmContact.leadSource,
            leadStatus: crmContact.leadStatus,
        })
            .from(crmContact)
            .where(ilike(crmContact.email, email))
            .limit(1);
        let contactId;
        if (!existingContact) {
            contactId = nanoid();
            await tx.insert(crmContact).values({
                id: contactId,
                firstName: person.firstName,
                lastName: person.lastName,
                fullName: person.fullName,
                email,
                phone,
                companyId,
                leadSource: "Website",
                leadStatus: "New",
                isActive: true,
                customFields: { form: input.source },
                externalSystem: "website",
                createdById: ownerId,
                ownerId,
            });
        }
        else {
            contactId = existingContact.id;
            await tx
                .update(crmContact)
                .set({
                phone: existingContact.phone || phone,
                companyId: existingContact.companyId || companyId,
                leadSource: existingContact.leadSource || "Website",
                leadStatus: existingContact.leadStatus || "New",
                isActive: true,
                updatedAt: new Date(),
            })
                .where(eq(crmContact.id, contactId));
        }
        const [recentDeal] = await tx
            .select({ id: crmDeal.id })
            .from(crmDeal)
            .where(and(eq(crmDeal.primaryContactId, contactId), eq(crmDeal.name, dealName), eq(crmDeal.pipelineId, pipeline.pipelineId), sql `${crmDeal.createdAt} > now() - interval '2 minutes'`))
            .limit(1);
        let dealId = null;
        if (!recentDeal) {
            dealId = nanoid();
            await tx.insert(crmDeal).values({
                id: dealId,
                name: dealName,
                description: details,
                companyId,
                primaryContactId: contactId,
                npanelTeamId: npanel?.teamId ?? null,
                pipelineId: pipeline.pipelineId,
                stageId: pipeline.stageId,
                amount,
                currency: "KES",
                probability: pipeline.probability,
                expectedRevenue,
                isActive: true,
                customFields: {
                    form: input.source,
                    service: input.service ?? null,
                    serviceLabel: label,
                    budget: input.budget ?? null,
                    budgetLabel: budget.label,
                    plan: input.plan ?? null,
                    serviceName: input.serviceName ?? null,
                    message: input.message?.trim() || null,
                    attribution: storedAttribution(input) ?? null,
                },
                externalSystem: "website",
                createdById: defaultOwnerId,
                ownerId,
            });
            await tx.insert(crmNote).values({
                id: nanoid(),
                content: details,
                contactId,
                companyId,
                dealId,
                createdById: defaultOwnerId,
            });
            const receivedAt = new Date();
            await tx.insert(crmTask).values({
                id: nanoid(),
                title: `Reply to ${person.fullName}`,
                description: `First reply to a website enquiry about ${label}.`,
                status: "todo",
                priority: "high",
                contactId,
                companyId,
                dealId,
                assignedToId: ownerId,
                dueDate: addBusinessMinutes(receivedAt, replyMinutesFor(pipeline.settings)),
                customFields: { kind: FIRST_REPLY_TASK_KIND },
                externalSystem: "website",
                createdById: defaultOwnerId,
            });
        }
        return {
            ok: true,
            contactId,
            dealId,
            serviceLabel: label,
            budgetLabel: budget.label,
            companyName: companyName || null,
            ownerId,
            existingCustomer: Boolean(npanel),
        };
    });
}
/**
 * Keep a lead that screening flagged out of the sales pipeline. It becomes a hidden contact in
 * the "Needs review" state with the original enquiry stored, so staff can approve it (which then
 * creates the company and deal as normal) or mark it as spam. No deal, no assignment, no reply.
 */
export async function holdWebsiteLead(input, screening) {
    const ownerId = await agencyOwnerId();
    const person = splitName(input.name);
    const email = input.email.trim().toLowerCase();
    const phone = input.phone?.trim() || null;
    const reasonNote = [
        `Held for review (score ${screening.score}).`,
        ...screening.reasons.map((r) => `- ${r.label}`),
    ].join("\n");
    return db.transaction(async (tx) => {
        const [existing] = await tx
            .select({
            id: crmContact.id,
            leadStatus: crmContact.leadStatus,
            customFields: crmContact.customFields,
        })
            .from(crmContact)
            .where(ilike(crmContact.email, email))
            .limit(1);
        let contactId;
        if (!existing) {
            contactId = nanoid();
            await tx.insert(crmContact).values({
                id: contactId,
                firstName: person.firstName,
                lastName: person.lastName,
                fullName: person.fullName,
                email,
                phone,
                leadSource: "Website",
                leadStatus: LEAD_STATUS_REVIEW,
                isActive: false,
                customFields: { form: input.source, screening, heldLead: input, attribution: storedAttribution(input) ?? null },
                externalSystem: "website",
                createdById: ownerId,
                ownerId,
            });
        }
        else {
            contactId = existing.id;
            const previous = (existing.customFields ?? {});
            const inQueue = existing.leadStatus === LEAD_STATUS_REVIEW || existing.leadStatus === LEAD_STATUS_SPAM;
            if (inQueue) {
                // Already in the queue: keep its state, refresh the held enquiry and count the repeat.
                await tx
                    .update(crmContact)
                    .set({
                    customFields: {
                        ...previous,
                        screening,
                        heldLead: input,
                        repeatSubmissions: (Number(previous.repeatSubmissions) || 0) + 1,
                    },
                    updatedAt: new Date(),
                })
                    .where(eq(crmContact.id, contactId));
            }
            // A contact already in the pipeline is left alone; the held enquiry is kept as a note below.
        }
        const heldElsewhere = existing && !(existing.leadStatus === LEAD_STATUS_REVIEW || existing.leadStatus === LEAD_STATUS_SPAM);
        await tx.insert(crmNote).values({
            id: nanoid(),
            content: heldElsewhere
                ? `${reasonNote}\n\nA new enquiry was held and is not in the pipeline:\n${input.message?.trim() ?? ""}`
                : reasonNote,
            contactId,
            createdById: ownerId,
        });
        return { ok: true, contactId, newlyHeld: !existing || Boolean(heldElsewhere), serviceLabel: serviceLabel(input) };
    });
}
