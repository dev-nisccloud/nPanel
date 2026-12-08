import type { Context } from "hono";
import { TRPCError } from "@trpc/server";
import { createContext } from "@npanel/api";
import {
  assertInfraAccess,
  infraCallerFromContext,
  type InfraTier,
} from "@npanel/api/lib/infra-access";

/** Returns a response to send when the caller is not an infrastructure user, otherwise null. */
export async function rejectUnlessInfra(
  c: Context,
  tier: InfraTier = "admin",
): Promise<Response | null> {
  try {
    const ctx = await createContext({ context: c });
    await assertInfraAccess(infraCallerFromContext(ctx), tier);
    return null;
  } catch (error) {
    if (error instanceof TRPCError && error.code === "UNAUTHORIZED") {
      return c.json({ error: "Unauthorized" }, 401);
    }
    if (error instanceof TRPCError && error.code === "FORBIDDEN") {
      return c.json({ error: "Forbidden" }, 403);
    }
    console.error("[infra-auth] check failed:", error);
    return c.json({ error: "Forbidden" }, 403);
  }
}
