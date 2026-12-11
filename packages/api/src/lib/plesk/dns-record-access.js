import { TRPCError } from "@trpc/server";
import { dnsRecordIdsFromParsed } from "./hosting-domain";
import { sendPleskXmlRequest } from "./xml-client";
import { parsePleskXml } from "./xml-utils";
export { dnsRecordIdsFromParsed };
function buildDnsGetXml(siteId) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <dns>
    <get_rec>
      <filter>
        <site-id>${siteId}</site-id>
      </filter>
    </get_rec>
  </dns>
</packet>`;
}
/** The record must already be in this site's zone. A miss is the same answer as no access. */
export async function assertDnsRecordOnSite(siteId, recordId) {
    if (!Number.isInteger(siteId) || siteId <= 0 || !Number.isInteger(recordId) || recordId <= 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "A hosting site and DNS record are required." });
    }
    const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(buildDnsGetXml(siteId));
    if (isHostUnreachable) {
        throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Plesk host is unreachable" });
    }
    if (isAuthError) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid Plesk credentials" });
    }
    if (!xml || xml.trim() === "") {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Empty response from Plesk server" });
    }
    const ids = dnsRecordIdsFromParsed(parsePleskXml(xml));
    if (!ids.includes(recordId)) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this resource",
        });
    }
}
