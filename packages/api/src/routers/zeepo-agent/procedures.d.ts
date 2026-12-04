export declare const zeepoAgentProcedure: import("@trpc/server").TRPCProcedureBuilder<import("../..").Context, object, {
    ipAddress: string | null | undefined;
    session: import("../..").Session;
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
    zeepoBilling: {
        teamId: string | null;
        sessionId: string | null;
    } | null;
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
