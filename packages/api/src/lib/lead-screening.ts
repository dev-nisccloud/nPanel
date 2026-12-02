/**
 * Gathers the facts about a website lead (domain age, mail records, earlier staff decisions)
 * and scores them with `scoreLead`. See lead-scoring.ts for the signals.
 */

import { promises as dns } from "node:dns";
import { and, db, eq, ilike } from "@npanel/db";
import { crmContact, user } from "@npanel/db/schema";

import {
	emailDomain,
	isFreeMailDomain,
	LEAD_STATUS_SPAM,
	registrableDomain,
	scoreLead,
	type LeadScreening,
} from "./lead-scoring";
import { rdapLookup } from "./whois/rdap-client";
import { whoisRegistrationDate } from "./whois/whois-port43";

export {
	HELD_LEAD_STATUSES,
	LEAD_STATUS_REVIEW,
	LEAD_STATUS_SPAM,
	REVIEW_THRESHOLD,
	type LeadScreening,
} from "./lead-scoring";

const LOOKUP_TIMEOUT_MS = 2500;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
	return Promise.race([
		promise.catch(() => fallback),
		new Promise<T>((resolve) => setTimeout(() => resolve(fallback), LOOKUP_TIMEOUT_MS)),
	]);
}

async function lookupDomainAgeDays(domain: string): Promise<number | null> {
	const registrable = registrableDomain(domain);
	const whois = await withTimeout(rdapLookup(registrable), null);
	let registeredAt = whois?.registrationDate ?? null;
	// Some registries (for example .us) have no RDAP server; ask their WHOIS server instead.
	if (!registeredAt && whois?.error) {
		registeredAt = await withTimeout(whoisRegistrationDate(registrable), null);
	}
	const registered = registeredAt ? Date.parse(registeredAt) : Number.NaN;
	if (!Number.isFinite(registered)) return null;
	return Math.max(0, Math.floor((Date.now() - registered) / 86_400_000));
}

/** True only when DNS answered and the domain has neither MX nor address records. */
async function domainCannotReceiveMail(domain: string): Promise<boolean> {
	const answered = { value: false };
	const check = async () => {
		const [mx, a] = await Promise.all([
			dns.resolveMx(domain).catch((err: NodeJS.ErrnoException) => {
				if (err.code === "ENOTFOUND" || err.code === "ENODATA") answered.value = true;
				return [] as Array<{ exchange: string }>;
			}),
			dns.resolve4(domain).catch((err: NodeJS.ErrnoException) => {
				if (err.code === "ENOTFOUND" || err.code === "ENODATA") answered.value = true;
				return [] as string[];
			}),
		]);
		return answered.value && mx.length === 0 && a.length === 0;
	};
	return withTimeout(check(), false);
}

/** Contacts staff have already judged, used so a decision on one lead protects the next. */
async function loadStaffDecisions(email: string, domain: string | null) {
	const [sender] = await db
		.select({ status: crmContact.leadStatus, customFields: crmContact.customFields })
		.from(crmContact)
		.where(ilike(crmContact.email, email))
		.limit(1);

	let domainMarkedSpam = false;
	if (domain && !isFreeMailDomain(domain)) {
		const [row] = await db
			.select({ id: crmContact.id })
			.from(crmContact)
			.where(
				and(
					ilike(crmContact.email, `%@${domain.replace(/[%_\\]/g, "")}`),
					eq(crmContact.leadStatus, LEAD_STATUS_SPAM),
				),
			)
			.limit(1);
		domainMarkedSpam = Boolean(row);
	}

	const screening = (sender?.customFields as { screening?: { override?: string } } | undefined)?.screening;
	return {
		senderMarkedSpam: sender?.status === LEAD_STATUS_SPAM,
		approvedBefore: screening?.override === "approved",
		alreadyWorking: sender?.status === "Contacted" || sender?.status === "Qualified",
		domainMarkedSpam,
	};
}

async function isKnownCustomer(email: string): Promise<boolean> {
	const [row] = await db
		.select({ id: user.id })
		.from(user)
		.where(and(ilike(user.email, email), eq(user.emailVerified, true)))
		.limit(1);
	return Boolean(row);
}

export type ScreenWebsiteLeadInput = { email: string; message?: string; elapsedMs?: number | null };

export async function screenWebsiteLead(input: ScreenWebsiteLeadInput): Promise<LeadScreening> {
	const email = input.email.trim().toLowerCase();
	const domain = emailDomain(email);
	const decisions = await loadStaffDecisions(email, domain);

	// A sender staff already approved, are already working with, or who is a verified nPanel
	// customer is not screened again. A sender staff marked as spam always is.
	if (!decisions.senderMarkedSpam) {
		if (decisions.approvedBefore || decisions.alreadyWorking || (await isKnownCustomer(email))) {
			return {
				score: 0,
				verdict: "clean",
				reasons: [],
				domain,
				domainAgeDays: null,
				checkedAt: new Date().toISOString(),
			};
		}
	}

	const lookable = domain != null && !isFreeMailDomain(domain);
	const [domainAgeDays, cannotReceive] = lookable
		? await Promise.all([lookupDomainAgeDays(domain), domainCannotReceiveMail(domain)])
		: [null, false];

	return scoreLead({
		email,
		message: input.message ?? "",
		elapsedMs: input.elapsedMs ?? null,
		domainAgeDays,
		domainCannotReceiveMail: cannotReceive,
		senderMarkedSpam: decisions.senderMarkedSpam,
		domainMarkedSpam: decisions.domainMarkedSpam,
	});
}
