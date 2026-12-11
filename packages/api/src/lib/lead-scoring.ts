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
export const REVIEW_THRESHOLD = 40;

export const LEAD_STATUS_REVIEW = "Needs review";
export const LEAD_STATUS_SPAM = "Spam";

export type LeadSignal = { code: string; points: number; label: string };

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

const FREE_MAIL_DOMAINS = new Set([
	"gmail.com",
	"googlemail.com",
	"yahoo.com",
	"yahoo.co.uk",
	"ymail.com",
	"outlook.com",
	"hotmail.com",
	"live.com",
	"msn.com",
	"icloud.com",
	"me.com",
	"proton.me",
	"protonmail.com",
	"aol.com",
	"mail.com",
	"zoho.com",
	"gmx.com",
]);

const DISPOSABLE_MAIL_DOMAINS = new Set([
	"mailinator.com",
	"guerrillamail.com",
	"10minutemail.com",
	"tempmail.com",
	"temp-mail.org",
	"yopmail.com",
	"trashmail.com",
	"sharklasers.com",
	"getnada.com",
	"dispostable.com",
	"maildrop.cc",
	"throwawaymail.com",
	"fakeinbox.com",
]);

const SECOND_LEVEL_LABELS = new Set(["co", "or", "ac", "go", "ne", "sc", "me", "com", "org", "net", "gov", "edu"]);

const URL_SHORTENERS = /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|ow\.ly|shorturl\.at)\b/i;

const PHISHING_WORDING =
	/(verify your account|confirm your (account|password|identity)|click (here|the link)|wire transfer|gift ?cards?|bitcoin|crypto(currency)?|usdt|your account (has been|will be) (suspended|closed)|act now|urgent(ly)? (payment|action|response)|invoice attached|password)/i;

const SALES_PITCH_WORDING =
	/(guest post|backlinks?|link building|first page of google|rank (your|the) (website|site)|i (noticed|visited|came across) your (website|site)|we offer (seo|web design|marketing) services|increase your (traffic|sales) by)/i;

export function emailDomain(email: string): string | null {
	const at = email.lastIndexOf("@");
	if (at < 0) return null;
	const domain = email.slice(at + 1).trim().toLowerCase();
	return domain.includes(".") ? domain : null;
}

/** example.co.ke -> example.co.ke, mail.example.com -> example.com */
export function registrableDomain(domain: string): string {
	const labels = domain.toLowerCase().split(".").filter(Boolean);
	if (labels.length <= 2) return labels.join(".");
	const tld = labels[labels.length - 1] ?? "";
	const second = labels[labels.length - 2] ?? "";
	const take = tld.length === 2 && SECOND_LEVEL_LABELS.has(second) ? 3 : 2;
	return labels.slice(-take).join(".");
}

export function isFreeMailDomain(domain: string): boolean {
	return FREE_MAIL_DOMAINS.has(domain.toLowerCase());
}

/** Pure scoring. Kept free of I/O so it is easy to reason about and test. */
export function scoreLead(facts: LeadScreeningFacts): LeadScreening {
	const reasons: LeadSignal[] = [];
	const add = (code: string, points: number, label: string) => reasons.push({ code, points, label });

	const domain = emailDomain(facts.email);
	const message = facts.message;

	if (facts.senderMarkedSpam) {
		add("sender_marked_spam", 100, "Staff already marked this email address as spam");
	}
	if (facts.domainMarkedSpam) {
		add("domain_marked_spam", 40, "Staff already marked another sender on this domain as spam");
	}
	if (domain && DISPOSABLE_MAIL_DOMAINS.has(domain)) {
		add("disposable_email", 60, "Disposable email address");
	}
	if (facts.domainCannotReceiveMail) {
		add("no_mail_records", 50, "The email domain has no mail or address records");
	}
	if (facts.domainAgeDays != null) {
		if (facts.domainAgeDays < 30) {
			add("domain_under_30_days", 50, `The email domain was registered ${facts.domainAgeDays} day(s) ago`);
		} else if (facts.domainAgeDays < 90) {
			add("domain_under_90_days", 35, `The email domain was registered ${facts.domainAgeDays} days ago`);
		}
	}

	const links = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
	if (links >= 3) add("many_links", 25, `The message contains ${links} links`);
	else if (links >= 1) add("has_link", 10, "The message contains a link");
	if (URL_SHORTENERS.test(message)) add("link_shortener", 25, "The message uses a link shortener");
	if (PHISHING_WORDING.test(message)) add("phishing_wording", 25, "Wording often used in phishing messages");
	if (SALES_PITCH_WORDING.test(message)) add("sales_pitch", 20, "Reads like a sales pitch to us, not an enquiry");

	if (facts.elapsedMs == null) {
		add("no_browser_timing", 20, "Not sent from the website form in a browser");
	} else if (facts.elapsedMs < 3000) {
		add("submitted_too_fast", 30, "Submitted within 3 seconds of the page opening");
	}

	const score = reasons.reduce((sum, r) => sum + r.points, 0);
	return {
		score,
		verdict: score >= REVIEW_THRESHOLD ? "review" : "clean",
		reasons,
		domain,
		domainAgeDays: facts.domainAgeDays,
		checkedAt: new Date().toISOString(),
	};
}

export const HELD_LEAD_STATUSES = [LEAD_STATUS_REVIEW, LEAD_STATUS_SPAM] as const;
