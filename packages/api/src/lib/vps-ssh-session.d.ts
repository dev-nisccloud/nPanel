import { parseVpsSshTicket, type VpsSshTicketClaims } from "./vps-ssh-ticket";
export { parseVpsSshTicket, type VpsSshTicketClaims };
/**
 * Customer tickets must name a team that owns the device.
 * Agency console tickets omit the team and are limited to agency staff.
 */
export declare function assertVpsSshAccess(claims: VpsSshTicketClaims): Promise<void>;
/** Address of this Hivelocity device. The websocket client does not choose it. */
export declare function resolveVpsSshHost(deviceId: number): Promise<string | null>;
/** Null when the instance is on and no power change is pending. */
export declare function vpsSshPowerBlockReason(deviceId: number): Promise<string | null>;
