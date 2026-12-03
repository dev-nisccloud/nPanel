import type { PleskDiskDeviceSnapshot, PleskObjectCountsSnapshot } from "@npanel/db/schema/plesk-server-metrics";
export type PleskServerStatSnapshot = {
    hostname: string | null;
    cpu: string | null;
    uptimeSeconds: number | null;
    insideVz: boolean | null;
    pleskVersion: string | null;
    pleskOs: string | null;
    load1: number | null;
    load5: number | null;
    load15: number | null;
    memTotal: number | null;
    memUsed: number | null;
    memFree: number | null;
    memShared: number | null;
    memBuffer: number | null;
    memCached: number | null;
    swapTotal: number | null;
    swapUsed: number | null;
    swapFree: number | null;
    diskDevices: PleskDiskDeviceSnapshot[];
    objects: PleskObjectCountsSnapshot;
};
export declare function parsePleskServerStatXml(xml: string): PleskServerStatSnapshot | null;
export declare function fetchPleskServerStats(): Promise<{
    snapshot: PleskServerStatSnapshot | null;
    unavailable: boolean;
    reason: "unreachable" | "auth" | "empty" | "parse" | null;
}>;
