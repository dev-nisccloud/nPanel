import { type SQL } from "drizzle-orm";
import type { TeamPermissionKey } from "../../lib/team-permissions/catalog";
type SessionUser = {
    id: string;
    role?: string | null;
};
export declare function permissionForPlatform(platform: string): TeamPermissionKey | null;
export declare function assetReadWhere(user: SessionUser, assetId: string, teamId?: string | null): SQL | undefined;
export declare function assertPlatformTeamRead(user: SessionUser, platform: string, teamId: string): Promise<void>;
export {};
