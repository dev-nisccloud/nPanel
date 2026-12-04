import { XMLParser } from "fast-xml-parser";
import { TRPCError } from "@trpc/server";
import { sendPleskXmlRequest } from "../plesk/xml-client";
import { readAssignedMailbox, type AssignedMailboxSettings } from "./rules";

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function mailGetXml(siteId: number, mailName: string): string {
	return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <mail>
    <get_info>
      <filter>
        <site-id>${siteId}</site-id>
        <name>${escapeXml(mailName)}</name>
      </filter>
      <mailbox/>
      <mailbox-usage/>
      <forwarding/>
      <aliases/>
      <autoresponder/>
    </get_info>
  </mail>
</packet>`;
}

/** Load one mailbox from Plesk. Returns null when that mailbox is not on the site. */
export async function fetchPleskMailbox(
	siteId: number,
	mailName: string,
): Promise<AssignedMailboxSettings | null> {
	if (!process.env.PLESK_XML_ENDPOINT) {
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Mail hosting is not configured.",
		});
	}

	const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(mailGetXml(siteId, mailName));
	if (isHostUnreachable) {
		throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Mail hosting is unreachable." });
	}
	if (isAuthError) {
		throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Mail hosting could not be reached." });
	}
	if (!xml || xml.trim() === "") {
		throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Mail hosting returned an empty response." });
	}

	let parsed: unknown;
	try {
		parsed = new XMLParser({ ignoreAttributes: false }).parse(xml);
	} catch (error) {
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Mail hosting returned a response that could not be read.",
			cause: error,
		});
	}

	const packet = parsed && typeof parsed === "object" ? (parsed as { packet?: { system?: { status?: unknown } } }).packet : undefined;
	if (String(packet?.system?.status ?? "").toLowerCase() === "error") {
		throw new TRPCError({ code: "BAD_REQUEST", message: "The mailbox could not be loaded." });
	}

	return readAssignedMailbox(parsed, mailName);
}
