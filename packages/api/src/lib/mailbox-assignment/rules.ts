export const MAILBOX_CAPABILITY_KEYS = [
	"password",
	"forwarding",
	"autoresponder",
	"quota",
	"outgoing",
	"aliases",
	"antivirus",
	"description",
	"mailbox",
] as const;

export type MailboxCapability = (typeof MAILBOX_CAPABILITY_KEYS)[number];

export type MailboxCapabilityGrants = Record<MailboxCapability, boolean>;

export const MAILBOX_CAPABILITY_CATALOG: readonly {
	key: MailboxCapability;
	label: string;
	description: string;
}[] = [
	{ key: "password", label: "Password", description: "Set a new mailbox password" },
	{ key: "forwarding", label: "Forwarding", description: "Turn forwarding on or off and change the addresses" },
	{ key: "autoresponder", label: "Auto-reply", description: "Edit the automatic reply" },
	{ key: "quota", label: "Mailbox size", description: "Change how much mail the mailbox can store" },
	{ key: "outgoing", label: "Outgoing limit", description: "Change how many messages can be sent per day" },
	{ key: "aliases", label: "Aliases", description: "Add or remove extra addresses on this mailbox" },
	{ key: "antivirus", label: "Virus filter", description: "Change incoming and outgoing virus scanning" },
	{ key: "description", label: "Description", description: "Edit the mailbox description" },
	{ key: "mailbox", label: "Mailbox on or off", description: "Enable or disable the mailbox" },
];

export type MailboxCapabilityFlags = {
	canPassword: boolean;
	canForwarding: boolean;
	canAutoresponder: boolean;
	canQuota: boolean;
	canOutgoing: boolean;
	canAliases: boolean;
	canAntivirus: boolean;
	canDescription: boolean;
	canMailbox: boolean;
};

const LOCAL_PART = /^[a-z0-9][a-z0-9._+-]{0,63}$/;
const DOMAIN_NAME =
	/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const FORWARD_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ANTIVIR = new Set(["off", "inout", "in", "out"]);

export function emptyGrants(): MailboxCapabilityGrants {
	return {
		password: false,
		forwarding: false,
		autoresponder: false,
		quota: false,
		outgoing: false,
		aliases: false,
		antivirus: false,
		description: false,
		mailbox: false,
	};
}

export function grantsFromFlags(flags: MailboxCapabilityFlags): MailboxCapabilityGrants {
	return {
		password: flags.canPassword,
		forwarding: flags.canForwarding,
		autoresponder: flags.canAutoresponder,
		quota: flags.canQuota,
		outgoing: flags.canOutgoing,
		aliases: flags.canAliases,
		antivirus: flags.canAntivirus,
		description: flags.canDescription,
		mailbox: flags.canMailbox,
	};
}

export function flagsFromGrants(grants: MailboxCapabilityGrants): MailboxCapabilityFlags {
	return {
		canPassword: grants.password,
		canForwarding: grants.forwarding,
		canAutoresponder: grants.autoresponder,
		canQuota: grants.quota,
		canOutgoing: grants.outgoing,
		canAliases: grants.aliases,
		canAntivirus: grants.antivirus,
		canDescription: grants.description,
		canMailbox: grants.mailbox,
	};
}

export function capabilityLabel(key: MailboxCapability): string {
	return MAILBOX_CAPABILITY_CATALOG.find((item) => item.key === key)?.label ?? key;
}

export function normalizeMailName(value: string): string | null {
	const trimmed = value.trim().toLowerCase();
	const at = trimmed.lastIndexOf("@");
	const local = (at === -1 ? trimmed : trimmed.slice(0, at)).trim();
	if (!LOCAL_PART.test(local)) return null;
	return local;
}

export function normalizeDomainName(value: string): string | null {
	const domain = value.trim().toLowerCase().replace(/\.$/, "");
	if (domain.length > 253 || !DOMAIN_NAME.test(domain)) return null;
	return domain;
}

export function mailboxEmailAddress(mailName: string, domainName: string): string | null {
	const local = normalizeMailName(mailName);
	const domain = normalizeDomainName(domainName);
	if (!local || !domain) return null;
	return `${local}@${domain}`;
}

export function normalizeMailboxEmail(value: string): {
	mailName: string;
	domainName: string;
	emailAddress: string;
} | null {
	const trimmed = value.trim().toLowerCase();
	const at = trimmed.lastIndexOf("@");
	if (at <= 0 || at === trimmed.length - 1) return null;
	const emailAddress = mailboxEmailAddress(trimmed.slice(0, at), trimmed.slice(at + 1));
	if (!emailAddress) return null;
	return {
		mailName: emailAddress.slice(0, emailAddress.lastIndexOf("@")),
		domainName: emailAddress.slice(emailAddress.lastIndexOf("@") + 1),
		emailAddress,
	};
}

export function passwordError(value: string): string | null {
	const password = value.trim();
	if (password.length < 12) return "Password must be at least 12 characters.";
	if (password.length > 64) return "Password must be at most 64 characters.";
	if (!/[a-z]/.test(password)) return "Password must include a lowercase letter.";
	if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter.";
	if (!/\d/.test(password)) return "Password must include a digit.";
	if (!/[^\w\s]/.test(password)) return "Password must include a special character.";
	return null;
}

export function normalizeForwardingAddresses(
	values: string[],
): { addresses: string[] } | { error: string } {
	const seen = new Set<string>();
	const addresses: string[] = [];
	for (const value of values) {
		const trimmed = value.trim().toLowerCase();
		if (!trimmed) continue;
		if (trimmed.length > 254 || !FORWARD_ADDRESS.test(trimmed)) {
			const shown = value.trim().slice(0, 80);
			return { error: `"${shown}" is not an email address.` };
		}
		if (seen.has(trimmed)) continue;
		seen.add(trimmed);
		addresses.push(trimmed);
	}
	if (addresses.length > 20) return { error: "A mailbox can forward to at most 20 addresses." };
	return { addresses };
}

export function normalizeAliasLocalParts(values: string[]): { aliases: string[] } | { error: string } {
	const seen = new Set<string>();
	const aliases: string[] = [];
	for (const value of values) {
		const local = normalizeMailName(value);
		if (!local) return { error: "Each alias must be the part before @." };
		if (seen.has(local)) continue;
		seen.add(local);
		aliases.push(local);
	}
	if (aliases.length > 20) return { error: "A mailbox can have at most 20 aliases." };
	return { aliases };
}

export function autoresponderError(value: {
	enabled?: boolean;
	subject?: string;
	content?: string;
}): string | null {
	if (!value.enabled) return null;
	const subject = value.subject?.trim() ?? "";
	const content = value.content?.trim() ?? "";
	if (!subject) return "Auto-reply needs a subject.";
	if (subject.length > 200) return "Auto-reply subject must be 200 characters or less.";
	if (!content) return "Auto-reply needs a message.";
	if (content.length > 5000) return "Auto-reply message must be 5,000 characters or less.";
	return null;
}

export type MailboxUpdateRequest = {
	password?: string;
	forwarding?: { enabled?: boolean; addresses?: string[] };
	aliases?: string[];
	previousAliases?: string[];
	autoresponder?: {
		enabled?: boolean;
		subject?: string;
		content?: string;
		contentType?: string;
		charset?: string;
		endDate?: string;
	};
	outgoingMessagesLimit?: number;
	description?: string;
	antivir?: "off" | "inout" | "in" | "out";
	mailbox?: { enabled?: boolean; quota?: number };
};

export function capabilitiesRequiredForUpdate(input: MailboxUpdateRequest): MailboxCapability[] {
	const needed = new Set<MailboxCapability>();
	if (input.password?.trim()) needed.add("password");
	if (input.forwarding) needed.add("forwarding");
	if (input.aliases || input.previousAliases) needed.add("aliases");
	if (input.autoresponder) needed.add("autoresponder");
	if (input.outgoingMessagesLimit !== undefined) needed.add("outgoing");
	if (input.description !== undefined) needed.add("description");
	if (input.antivir) needed.add("antivirus");
	if (input.mailbox && input.mailbox.quota !== undefined) needed.add("quota");
	if (input.mailbox && input.mailbox.enabled !== undefined) needed.add("mailbox");
	return MAILBOX_CAPABILITY_KEYS.filter((key) => needed.has(key));
}

export function deniedCapabilities(
	grants: MailboxCapabilityGrants,
	required: readonly MailboxCapability[],
): MailboxCapability[] {
	return required.filter((key) => !grants[key]);
}

export type AssignedMailboxSettings = {
	mailName: string;
	enabled: boolean;
	quota: number | null;
	usage: number | null;
	forwardingEnabled: boolean;
	forwardingAddresses: string[];
	aliases: string[];
	autoresponderEnabled: boolean;
	autoresponderSubject: string;
	autoresponderContent: string;
	autoresponderContentType: string;
	autoresponderCharset: string;
	autoresponderEndDate: string;
	antivir: "off" | "inout" | "in" | "out" | null;
	description: string;
	outgoingMessagesLimit: number | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	return value as Record<string, unknown>;
}

function asList(value: unknown): unknown[] {
	if (value == null || value === "") return [];
	return Array.isArray(value) ? value : [value];
}

function asText(value: unknown): string {
	if (value == null) return "";
	if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
		return String(value);
	}
	const record = asRecord(value);
	if (record && "#text" in record) return asText(record["#text"]);
	return "";
}

function asBool(value: unknown): boolean {
	if (value === true || value === 1) return true;
	if (typeof value === "string") {
		const normalized = value.trim().toLowerCase();
		return normalized === "true" || normalized === "1" || normalized === "on";
	}
	return false;
}

function asNumber(value: unknown): number | null {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	const text = asText(value).trim();
	if (!text) return null;
	const number = Number(text);
	return Number.isFinite(number) ? number : null;
}

function mailResults(parsed: unknown): Record<string, unknown>[] {
	const packet = asRecord(asRecord(parsed)?.packet);
	const mail = asRecord(packet?.mail);
	const info = asRecord(mail?.get_info);
	return asList(info?.result)
		.map(asRecord)
		.filter((item): item is Record<string, unknown> => item != null);
}

/** Read one mailbox from a Plesk get_info packet. The password is never copied out. */
export function readAssignedMailbox(parsed: unknown, mailName: string): AssignedMailboxSettings | null {
	const wanted = mailName.trim().toLowerCase();
	for (const result of mailResults(parsed)) {
		if (asText(result.status).trim().toLowerCase() === "error") continue;
		const mail = asRecord(result.mailname);
		if (!mail) continue;
		const name = asText(mail.name).trim().toLowerCase();
		if (!name || name !== wanted) continue;

		const mailbox = asRecord(mail.mailbox);
		const forwarding = asRecord(mail.forwarding);
		const aliasValues = [
			...asList(mail.alias),
			...asList(asRecord(mail.aliases)?.alias),
		]
			.map(asText)
			.map((alias) => alias.trim())
			.filter(Boolean);
		const wrapped = asRecord(mail.autoresponders)?.autoresponder;
		const responders = asList(mail.autoresponder ?? wrapped)
			.map(asRecord)
			.filter((item): item is Record<string, unknown> => item != null);
		const chosen = responders.find((item) => asBool(item.enabled)) ?? responders[0];
		const antivir = asText(mail.antivir).trim().toLowerCase();
		const endDate = asText(chosen?.end_date ?? chosen?.["end-date"]).trim();
		const outgoing = asNumber(mail["outgoing-messages-mbox-limit"]);

		return {
			mailName: name,
			enabled: mailbox ? asBool(mailbox.enabled) : false,
			quota: mailbox ? asNumber(mailbox.quota) : null,
			usage: mailbox ? asNumber(mailbox.usage) : null,
			forwardingEnabled: forwarding ? asBool(forwarding.enabled) : false,
			forwardingAddresses: asList(forwarding?.address).map(asText).map((item) => item.trim()).filter(Boolean),
			aliases: aliasValues,
			autoresponderEnabled: chosen ? asBool(chosen.enabled) : false,
			autoresponderSubject: asText(chosen?.subject),
			autoresponderContent: asText(chosen?.text),
			autoresponderContentType: asText(chosen?.content_type ?? chosen?.["content-type"]) || "text/plain",
			autoresponderCharset: asText(chosen?.charset) || "UTF-8",
			autoresponderEndDate: endDate === "0" ? "" : endDate,
			antivir: ANTIVIR.has(antivir) ? (antivir as AssignedMailboxSettings["antivir"]) : null,
			description: asText(mail.description),
			outgoingMessagesLimit: outgoing,
		};
	}
	return null;
}
