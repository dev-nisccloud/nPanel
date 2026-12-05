import { TRPCError } from "@trpc/server";
import { protectedProcedure } from "../../trpc";
import {
  assertCanAccessHostingDomain,
  hostingHostname,
  isAgencyUserRole,
} from "./hosting-access";
import { sendPleskRestRequest } from "./rest-client";
import type { TeamPermissionGrantedAccess } from "../team-permissions/catalog";

export function wordpressInstallationHost(installation: unknown): string {
  if (!installation || typeof installation !== "object") return "";
  const row = installation as { domain?: { name?: unknown }; url?: unknown };
  const domainName = typeof row.domain?.name === "string" ? row.domain.name : "";
  const url = typeof row.url === "string" ? row.url : "";
  return hostingHostname(domainName || url);
}

export async function assertCanAccessWpInstallation(params: {
  installationId: number;
  userId: string;
  role: string | null | undefined;
  access?: TeamPermissionGrantedAccess;
}): Promise<void> {
  if (isAgencyUserRole(params.role)) return;
  if (!Number.isInteger(params.installationId) || params.installationId <= 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "A WordPress installation is required." });
  }

  const { data, isAuthError, isHostUnreachable, statusCode } = await sendPleskRestRequest(
    `/v1/installations/${params.installationId}`,
    "GET",
  );
  if (isHostUnreachable) {
    throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Plesk host is unreachable" });
  }
  if (isAuthError) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid Plesk credentials" });
  }
  const host = statusCode >= 200 && statusCode < 300 ? wordpressInstallationHost(data) : "";
  if (!host) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this resource",
    });
  }
  await assertCanAccessHostingDomain({
    domain: host,
    userId: params.userId,
    role: params.role,
    key: "hosting.wordpress",
    access: params.access ?? "read",
  });
}

function installationIdsFrom(raw: unknown): number[] {
  if (!raw || typeof raw !== "object") return [];
  const row = raw as { installationId?: unknown; installationIds?: unknown; installationsIds?: unknown };
  const ids: number[] = [];
  const single = Number(row.installationId);
  if (Number.isInteger(single) && single > 0) ids.push(single);
  for (const list of [row.installationIds, row.installationsIds]) {
    if (!Array.isArray(list)) continue;
    for (const value of list) {
      const id = Number(value);
      if (Number.isInteger(id) && id > 0) ids.push(id);
    }
  }
  return [...new Set(ids)];
}

function domainFrom(raw: unknown): string {
  if (!raw || typeof raw !== "object") return "";
  const row = raw as { domain?: unknown; domainName?: unknown };
  if (typeof row.domain === "string") return row.domain;
  if (typeof row.domainName === "string") return row.domainName;
  return "";
}

/** Reads that describe the WordPress Toolkit itself rather than any one site. */
const WP_SERVER_WIDE_CUSTOMER_READS = new Set(["plesk.wpFeatures.getSecurityMeasures"]);

/**
 * WordPress calls name an installation or a domain. HQ staff skip the check.
 * A customer must already have that domain on a team that granted WordPress access,
 * and a customer call that names neither is refused.
 */
export const wpInstallationProcedure = protectedProcedure.use(async ({ ctx, next, type, getRawInput, path }) => {
  const raw = await getRawInput();
  const access = type === "mutation" ? "write" : "read";
  const userId = ctx.session.user.id;
  const role = ctx.session.user.role;
  const installationIds = installationIdsFrom(raw);
  const domain = domainFrom(raw);
  if (
    !isAgencyUserRole(role) &&
    installationIds.length === 0 &&
    !domain &&
    !WP_SERVER_WIDE_CUSTOMER_READS.has(path)
  ) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this resource",
    });
  }
  for (const installationId of installationIds) {
    await assertCanAccessWpInstallation({ installationId, userId, role, access });
  }
  if (domain) {
    await assertCanAccessHostingDomain({
      domain,
      userId,
      role,
      key: "hosting.wordpress",
      access,
    });
  }
  return next();
});
