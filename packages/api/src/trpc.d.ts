import type { Context } from "./context";
export type { Context } from "./context";
export declare const t: import("@trpc/server").TRPCRootObject<Context, object, {
    errorFormatter({ shape, error, ctx }: import("@trpc/server/unstable-core-do-not-import").ErrorFormatterOptions<Context>): {
        message: string;
        data: {
            stack: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
        };
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
}, {
    ctx: Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}>;
export declare const router: import("@trpc/server").TRPCRouterBuilder<{
    ctx: Context;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}>;
export declare const publicProcedure: import("@trpc/server").TRPCProcedureBuilder<Context, object, {}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, import("@trpc/server").TRPCDefaultErrorShape>;
export declare const protectedProcedure: import("@trpc/server").TRPCProcedureBuilder<Context, object, {
    session: {
        user: import("./context").SessionUser;
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expiresAt: Date;
            token: string;
            ipAddress?: string | null | undefined;
            userAgent?: string | null | undefined;
        };
    };
    ipAddress: string;
    userAgent: string;
    apiKey: {
        id: string;
        permissions: string[];
    };
    mfaRequired: boolean;
    mfaVerified: boolean;
    mfaSetupRequired: boolean;
    reauthRequired: boolean;
    createCaller: (ctx: Context) => unknown;
    apiKeyError: string;
    req: import("hono").HonoRequest<any, unknown>;
    getCookie: (name: string) => string | undefined;
    setCookie: (name: string, value: string, options?: import("./context").CookieOptions) => void;
    db: import("drizzle-orm/node-postgres").NodePgDatabase<typeof import("@npanel/db/schema")> & {
        $client: import("pg").Pool;
    };
    ip: string;
}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, import("@trpc/server").TRPCDefaultErrorShape>;
export declare const agencyStaffProcedure: import("@trpc/server").TRPCProcedureBuilder<Context, object, {
    session: {
        user: import("./context").SessionUser;
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expiresAt: Date;
            token: string;
            ipAddress?: string | null | undefined;
            userAgent?: string | null | undefined;
        };
    };
    ipAddress: string;
    userAgent: string;
    apiKey: {
        id: string;
        permissions: string[];
    };
    mfaRequired: boolean;
    mfaVerified: boolean;
    mfaSetupRequired: boolean;
    reauthRequired: boolean;
    createCaller: (ctx: Context) => unknown;
    apiKeyError: string;
    req: import("hono").HonoRequest<any, unknown>;
    getCookie: (name: string) => string | undefined;
    setCookie: (name: string, value: string, options?: import("./context").CookieOptions) => void;
    db: import("drizzle-orm/node-postgres").NodePgDatabase<typeof import("@npanel/db/schema")> & {
        $client: import("pg").Pool;
    };
    ip: string;
}, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, import("@trpc/server").TRPCUnsetMarker, false, import("@trpc/server").TRPCDefaultErrorShape>;
