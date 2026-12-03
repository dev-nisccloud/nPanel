import { XMLParser } from "fast-xml-parser";
import { sendPleskXmlRequest } from "./xml-client";
function pleskXmlScalar(value) {
    if (value == null)
        return undefined;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return String(value).trim();
    }
    if (typeof value === "object" && value !== null && "#text" in value) {
        const t = value["#text"];
        if (t == null)
            return undefined;
        return String(t).trim();
    }
    return undefined;
}
function toNumber(value) {
    const raw = pleskXmlScalar(value);
    if (raw == null || raw === "")
        return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
}
function toCount(value) {
    return Math.max(0, toNumber(value) ?? 0);
}
function asArray(value) {
    if (value == null)
        return [];
    return Array.isArray(value) ? value : [value];
}
function parseDiskDevices(diskspace) {
    if (!diskspace || typeof diskspace !== "object")
        return [];
    const devices = asArray(diskspace.device);
    return devices
        .map((device) => ({
        name: pleskXmlScalar(device?.name) || "disk",
        total: toNumber(device?.total) ?? 0,
        used: toNumber(device?.used) ?? 0,
        free: toNumber(device?.free) ?? 0,
    }))
        .filter((device) => device.total > 0 || device.used > 0 || device.free > 0);
}
function parseObjects(objects) {
    const node = objects && typeof objects === "object" ? objects : {};
    return {
        clients: toCount(node.clients),
        domains: toCount(node.domains),
        activeDomains: toCount(node.active_domains),
        mailBoxes: toCount(node.mail_boxes),
        databases: toCount(node.databases),
    };
}
export function parsePleskServerStatXml(xml) {
    const parser = new XMLParser({
        ignoreAttributes: false,
        parseAttributeValue: true,
        trimValues: true,
    });
    const parsed = parser.parse(xml);
    const result = parsed?.packet?.server?.get?.result;
    const resultNodes = asArray(result).filter((node) => Boolean(node) && typeof node === "object");
    if (resultNodes.length === 0)
        return null;
    const resultNode = resultNodes.reduce((merged, node) => {
        const status = pleskXmlScalar(node.status);
        if (status && status.toLowerCase() !== "ok")
            return merged;
        return { ...merged, ...node };
    }, {});
    const stat = resultNode.stat;
    if (!stat || typeof stat !== "object")
        return null;
    const version = (stat.version ?? {});
    const other = (stat.other ?? {});
    const load = (stat.load_avg ?? {});
    const mem = (stat.mem ?? {});
    const swap = (stat.swap ?? {});
    const genInfo = resultNode.gen_info ?? {};
    return {
        hostname: pleskXmlScalar(genInfo.server_name) ?? null,
        cpu: pleskXmlScalar(other.cpu) ?? null,
        uptimeSeconds: toNumber(other.uptime),
        insideVz: pleskXmlScalar(other.inside_vz) === "true",
        pleskVersion: pleskXmlScalar(version.plesk_version) ?? null,
        pleskOs: pleskXmlScalar(version.plesk_os) ?? null,
        load1: toNumber(load.l1),
        load5: toNumber(load.l5),
        load15: toNumber(load.l15),
        memTotal: toNumber(mem.total),
        memUsed: toNumber(mem.used),
        memFree: toNumber(mem.free),
        memShared: toNumber(mem.shared),
        memBuffer: toNumber(mem.buffer),
        memCached: toNumber(mem.cached ?? mem.cache),
        swapTotal: toNumber(swap.total),
        swapUsed: toNumber(swap.used),
        swapFree: toNumber(swap.free),
        diskDevices: parseDiskDevices(stat.diskspace),
        objects: parseObjects(stat.objects),
    };
}
const SERVER_STAT_PACKET = `<?xml version="1.0" encoding="UTF-8"?>
<packet>
  <server>
    <get>
      <gen_info/>
      <stat/>
    </get>
  </server>
</packet>`;
export async function fetchPleskServerStats() {
    const { xml, isAuthError, isHostUnreachable } = await sendPleskXmlRequest(SERVER_STAT_PACKET);
    if (isHostUnreachable) {
        return { snapshot: null, unavailable: true, reason: "unreachable" };
    }
    if (isAuthError) {
        return { snapshot: null, unavailable: true, reason: "auth" };
    }
    if (!xml?.trim()) {
        return { snapshot: null, unavailable: true, reason: "empty" };
    }
    const snapshot = parsePleskServerStatXml(xml);
    if (!snapshot) {
        return { snapshot: null, unavailable: true, reason: "parse" };
    }
    return { snapshot, unavailable: false, reason: null };
}
