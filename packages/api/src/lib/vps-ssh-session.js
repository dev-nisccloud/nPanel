import { isIP } from "node:net";
import { TRPCError } from "@trpc/server";
import { hivelocityRequest } from "./hivelocity-client";
import { fetchVpsPowerStatus } from "./hivelocity-vps-upgrade";
import { getRedisClient } from "./redis";
import { assertHivelocityDeviceLinkedToTeam } from "../routers/hivelocity/team-hivelocity-access";
import { parseVpsSshTicket, vpsSshTicketOmitsRequiredTeam } from "./vps-ssh-ticket";
export { parseVpsSshTicket };
/** Same key the power mutation writes while a start, stop, or reboot is in flight. */
const POWER_ACTION_KEY = (deviceId) => `vps:power-action:${deviceId}`;
/**
 * Customer tickets must name a team that owns the device.
 * Agency console tickets omit the team and are limited to agency staff.
 */
export async function assertVpsSshAccess(claims) {
    if (vpsSshTicketOmitsRequiredTeam(claims)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this server" });
    }
    if (claims.teamSlug && claims.teamResourceCategory) {
        await assertHivelocityDeviceLinkedToTeam({
            teamSlug: claims.teamSlug,
            deviceId: claims.deviceId,
            category: claims.teamResourceCategory,
            userId: claims.userId,
            role: claims.role,
        });
    }
}
function readPrimaryIp(raw) {
    if (!raw || typeof raw !== "object")
        return null;
    const ip = raw.primaryIp;
    if (typeof ip !== "string")
        return null;
    const trimmed = ip.trim();
    return isIP(trimmed) === 0 ? null : trimmed;
}
/** Address of this Hivelocity device. The websocket client does not choose it. */
export async function resolveVpsSshHost(deviceId) {
    const vps = await hivelocityRequest(`/vps/${deviceId}`, { requireApiKey: true }).catch(() => null);
    const vpsIp = readPrimaryIp(vps);
    if (vpsIp)
        return vpsIp;
    const device = await hivelocityRequest(`/device/${deviceId}`, { requireApiKey: true }).catch(() => null);
    return readPrimaryIp(device);
}
/** Null when the instance is on and no power change is pending. */
export async function vpsSshPowerBlockReason(deviceId) {
    const redis = getRedisClient();
    if (redis) {
        const pending = await redis.get(`${POWER_ACTION_KEY(deviceId)}`).catch(() => null);
        if (pending) {
            return "Power action in progress. Wait for the instance to finish starting before connecting.";
        }
    }
    const status = await fetchVpsPowerStatus(deviceId);
    if (status !== "on") {
        return "Instance is powered off. Start it from the Overview tab before using SSH.";
    }
    return null;
}
