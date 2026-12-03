export declare const zeepoAgentProcedure: import("@trpc/server").TRPCProcedureBuilder<import("../..").Context, object, {
    ipAddress: string | null | undefined;
    userAgent: string | null;
    session: import("../..").Session;
    apiKey: {
        id: string;
        permissions: string[];
    } | undefined;
    mfaRequired: boolean | undefined;
    mfaVerified: boolean | undefined;
    mfaSetupRequired: boolean | undefined;
    reauthRequired: boolean | undefined;
    createCaller: ((ctx: import("../..").Context) => unknown) | undefined;
    apiKeyError: string | null | undefined;
    req: import("hono").HonoRequest<any, unknown>;
    getCookie: (name: string) => string | undefined;
    setCookie: (name: string, value: string, options?: import("../../context").CookieOptions) => void;
    db: import("drizzle-orm/node-postgres").NodePgDatabase<typeof import("@npanel/db/schema")> & {
        $client: import("pg").Pool;
    };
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
