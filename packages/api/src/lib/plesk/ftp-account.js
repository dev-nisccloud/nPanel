import { TRPCError } from "@trpc/server";
import { XMLParser } from "fast-xml-parser";
import { and, eq, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { hostingSubscription, niscServicePlan } from "@npanel/db/schema/hosting";
import { niscClientSubscription } from "@npanel/db/schema/products";
import { serviceSubscription } from "@npanel/db/schema/service-subscriptions";
import { team, teamMember } from "@npanel/db/schema/teams";
import { sendPleskXmlRequest } from "./xml-client";
const AGENCY_ROLES = new Set(["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"]);
function pleskScalar(value) {
    if (value == null)
        return undefined;
    if (typeof value === "string" || typeof value === "number")
        return String(value).trim();
    if (typeof value === "object" && value !== null && "#text" in value) {
        const text = value["#text"];
        if (text == null)
            return undefined;
        return String(text).trim();
    }
    return undefined;
}
async function userCanReadTeam(teamId, userId) {
    const [membership, ownedTeam] = await Promise.all([
        db.query.teamMember.findFirst({
            where: and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)),
            columns: { id: true },
        }),
        db.query.team.findFirst({
            where: and(eq(team.id, teamId), eq(team.createdById, userId)),
            columns: { id: true },
        }),
    ]);
    return Boolean(membership || ownedTeam);
}
async function assertCanUsePleskWebspace(pleskId, userId, role) {
    if (AGENCY_ROLES.has(role ?? ""))
        return;
    const idStr = String(pleskId);
    const rows = await db
        .select({ teamId: niscClientSubscription.teamId })
        .from(niscClientSubscription)
        .where(or(eq(niscClientSubscription.pleskFilterId, idStr), sql `(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${idStr}`))
        .limit(20);
    const viaHosting = await db
        .select({ teamId: niscClientSubscription.teamId })
        .from(niscClientSubscription)
        .innerJoin(hostingSubscription, eq(niscClientSubscription.hostingSubscriptionId, hostingSubscription.id))
        .where(eq(hostingSubscription.pleskFilterId, idStr))
        .limit(20);
    const viaService = await db
        .select({ teamId: serviceSubscription.teamId })
        .from(serviceSubscription)
        .innerJoin(hostingSubscription, eq(serviceSubscription.hostingSubscriptionId, hostingSubscription.id))
        .innerJoin(niscServicePlan, eq(serviceSubscription.niscServicePlanId, niscServicePlan.id))
        .where(and(eq(hostingSubscription.pleskFilterId, idStr), eq(niscServicePlan.planType, "HOSTING")))
        .limit(20);
    const teamIds = [...rows, ...viaHosting, ...viaService]
        .map((row) => row.teamId)
        .filter((id) => Boolean(id));
    for (const teamId of teamIds) {
        if (await userCanReadTeam(teamId, userId))
            return;
    }
    throw new TRPCError({
        code: "FORBIDDEN",
        message: "You do not have access to this hosting account.",
    });
}
function ftpProperty(hosting, name) {
    if (!hosting || typeof hosting !== "object")
        return null;
    const virtual = hosting.vrt_hst;
    const raw = virtual?.property;
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    for (const entry of list) {
        if (!entry || typeof entry !== "object")
            continue;
        const record = entry;
        if (pleskScalar(record.name) !== name)
            continue;
        const value = pleskScalar(record.value);
        if (value)
            return value;
    }
    return null;
}
/**
 * The FTP login and password come from the hosting account the caller can open.
 * The username and password on the request are ignored.
 */
export async function resolveOwnedFtpLogin(params) {
    const pleskId = Number(params.pleskSubscriptionId);
    if (!Number.isInteger(pleskId) || pleskId <= 0) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Choose a hosting account before opening its files.",
        });
    }
    await assertCanUsePleskWebspace(pleskId, params.userId, params.role);
    if (!process.env.PLESK_XML_ENDPOINT) {
        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Hosting is not configured.",
        });
    }
    const xmlRequest = `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <webspace>
    <get>
      <filter><id>${pleskId}</id></filter>
      <dataset><hosting/></dataset>
    </get>
  </webspace>
</packet>`;
    const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(xmlRequest);
    if (isHostUnreachable) {
        throw new TRPCError({
            code: "SERVICE_UNAVAILABLE",
            message: "The hosting server could not be reached.",
        });
    }
    if (isAuthError || !xml?.trim()) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "The hosting account could not be read.",
        });
    }
    const parser = new XMLParser({ ignoreAttributes: false });
    const parsed = parser.parse(xml);
    const raw = parsed.packet?.webspace?.get?.result;
    const result = (Array.isArray(raw) ? raw[0] : raw);
    const login = ftpProperty(result?.data?.hosting, "ftp_login");
    const password = ftpProperty(result?.data?.hosting, "ftp_password");
    if (!login || !password) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "This hosting account has no FTP login.",
        });
    }
    return { user: login, password };
}
