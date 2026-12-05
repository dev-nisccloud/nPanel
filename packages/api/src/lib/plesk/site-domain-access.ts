import { TRPCError } from "@trpc/server";
import { domainNamesFromPleskGet, hostingHostname, subdomainIdsFromParsed } from "./hosting-domain";
import { sendPleskXmlRequest } from "./xml-client";
import { escapeXml, parsePleskXml } from "./xml-utils";

export { domainNamesFromPleskGet, subdomainIdsFromParsed };

function buildWebspaceNameXml(siteId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <webspace>
    <get>
      <filter><id>${siteId}</id></filter>
      <dataset><gen_info/></dataset>
    </get>
  </webspace>
</packet>`;
}

function buildChildSiteNamesXml(siteId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <site>
    <get>
      <filter><parent-id>${siteId}</parent-id></filter>
      <dataset><gen_info/></dataset>
    </get>
  </site>
</packet>`;
}

async function pleskNames(xmlRequest: string): Promise<string[]> {
  const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(xmlRequest);
  if (isHostUnreachable) {
    throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Plesk host is unreachable" });
  }
  if (isAuthError) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid Plesk credentials" });
  }
  if (!xml || xml.trim() === "") return [];
  return domainNamesFromPleskGet(parsePleskXml(xml));
}

export async function domainNamesOnPleskSite(siteId: number): Promise<string[]> {
  if (!Number.isInteger(siteId) || siteId <= 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "A hosting site is required." });
  }
  const [webspaceNames, siteNames] = await Promise.all([
    pleskNames(buildWebspaceNameXml(siteId)),
    pleskNames(buildChildSiteNamesXml(siteId)).catch((error: unknown) => {
      if (error instanceof TRPCError && (error.code === "SERVICE_UNAVAILABLE" || error.code === "UNAUTHORIZED")) {
        throw error;
      }
      return [] as string[];
    }),
  ]);
  return [...new Set([...webspaceNames, ...siteNames])];
}

export async function assertParentDomainOnSite(siteId: number, parentDomain: string): Promise<void> {
  const parent = hostingHostname(parentDomain);
  if (!parent) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "A parent domain is required." });
  }
  const names = await domainNamesOnPleskSite(siteId);
  if (!names.includes(parent)) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this resource",
    });
  }
}

export function buildSubdomainListXml(parentDomain: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <subdomain>
    <get>
      <filter>
        <parent-name>${escapeXml(parentDomain)}</parent-name>
      </filter>
    </get>
  </subdomain>
</packet>`;
}

export async function assertSubdomainOnParent(params: {
  parentDomain: string;
  id?: number;
  name?: string;
}): Promise<void> {
  const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(
    buildSubdomainListXml(params.parentDomain),
  );
  if (isHostUnreachable) {
    throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Plesk host is unreachable" });
  }
  if (isAuthError) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid Plesk credentials" });
  }
  if (!xml || xml.trim() === "") {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Empty response from Plesk server" });
  }
  const rows = subdomainIdsFromParsed(parsePleskXml(xml));
  const wantedName = params.name?.trim().toLowerCase();
  const match = rows.some((row) => {
    if (params.id !== undefined) return row.id === params.id;
    return !!wantedName && row.name.trim().toLowerCase() === wantedName;
  });
  if (!match) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this resource",
    });
  }
}
