import type { TeamPermissionGrantedAccess } from "../team-permissions/catalog";
export declare function wordpressInstallationHost(installation: unknown): string;
export declare function assertCanAccessWpInstallation(params: {
    installationId: number;
    userId: string;
    role: string | null | undefined;
    access?: TeamPermissionGrantedAccess;
}): Promise<void>;
/**
 * WordPress calls name an installation or a domain. HQ staff skip the check.
 * A customer must already have that domain on a team that granted WordPress access.
 */
export declare const wpInstallationProcedure: import("@trpc/server").TRPCProcedureBuilder<import("../..").Context, object, {
    ipAddress: string | null | undefined;
    session: {
        user: import("../..").SessionUser;
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expiresAt: Date;
            token: string;
            ipAddress?: string | null | undefined | undefined;
            userAgent?: string | null | undefined | undefined;
        };
    };
    userAgent: string | null;
    apiKey: {
        id: string;
        permissions: string[];
    } | undefined;
    db: import("drizzle-orm/node-postgres").NodePgDatabase<typeof import("@npanel/db/schema")> & {
        $client: import("pg").Pool;
    };
    reauthRequired: boolean | undefined;
    mfaRequired: boolean | undefined;
    mfaVerified: boolean | undefined;
    req: import("hono").HonoRequest<any, unknown>;
    getCookie: (name: string) => string | undefined;
    setCookie: (name: string, value: string, options?: import("../../context").CookieOptions) => void;
    mfaSetupRequired: boolean | undefined;
    createCaller: ((ctx: import("../..").Context) => unknown) | undefined;
    apiKeyError: string | null | undefined;
    ip: string | null;
}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, {
    message: string;
    data: {
        stack: string | undefined;
        code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
        httpStatus: number;
        path?: string;
    };
    code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
}>;
