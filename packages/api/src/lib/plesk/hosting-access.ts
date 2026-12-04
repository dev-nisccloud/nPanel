import { TRPCError } from "@trpc/server";
import { and, eq, inArray, or, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { hostingSubscription } from "@npanel/db/schema/hosting";
import { niscClientSubscription } from "@npanel/db/schema/products";
import { serviceSubscription } from "@npanel/db/schema/service-subscriptions";
import { team, teamMember } from "@npanel/db/schema/teams";
import {
	assertAnyTeamModulePermission,
	assertTeamPermission,
} from "../team-permissions/assert";
import type {
	TeamPermissionGrantedAccess,
	TeamPermissionKey,
} from "../team-permissions/catalog";
import { hostingDomainCovers, hostingHostname } from "./hosting-domain";

export { hostingDomainCovers, hostingHostname };

export function isAgencyUserRole(role: string | null | undefined): boolean {
  return ["AGENCY_USER", "AGENCY_ADMIN", "AGENCY_SUPER_ADMIN"].includes(role ?? "");
}

async function userCanReadTeam(
  teamId: string,
  userId: string,
): Promise<boolean> {
  const [membership, ownedTeam] = await Promise.all([
    db.query.teamMember.findFirst({
      where: and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId)),
      columns: { id: true },
    }),
    db.query.team.findFirst({
      where: and(eq(team.id, teamId), eq(team.createdById, userId)),
      columns: { id: true },
    }),
  ]);
  return !!(membership || ownedTeam);
}

export async function teamIdsLinkedToPleskSite(siteId: number): Promise<string[]> {
  const idStr = String(siteId);
  const [direct, viaHosting, viaLegacy] = await Promise.all([
    db
      .select({ teamId: niscClientSubscription.teamId })
      .from(niscClientSubscription)
      .where(
        or(
          eq(niscClientSubscription.pleskFilterId, idStr),
          sql`(${niscClientSubscription.serviceRefs}->>'pleskSubscriptionId') = ${idStr}`,
        ),
      ),
    db
      .select({ teamId: niscClientSubscription.teamId })
      .from(niscClientSubscription)
      .innerJoin(
        hostingSubscription,
        eq(niscClientSubscription.hostingSubscriptionId, hostingSubscription.id),
      )
      .where(eq(hostingSubscription.pleskFilterId, idStr)),
    db
      .select({ teamId: serviceSubscription.teamId })
      .from(serviceSubscription)
      .innerJoin(
        hostingSubscription,
        eq(serviceSubscription.hostingSubscriptionId, hostingSubscription.id),
      )
      .where(eq(hostingSubscription.pleskFilterId, idStr)),
  ]);

  const ids = new Set<string>();
  for (const row of [...direct, ...viaHosting, ...viaLegacy]) {
    if (row.teamId) ids.add(row.teamId);
  }
  return [...ids];
}

/**
 * Agency staff may act on any Plesk webspace. Customers must have a linked
 * nisc_client_subscription (or legacy service_subscription) for a team they can read.
 */
export async function assertCanAccessPleskSite(params: {
  siteId: number;
  userId: string;
  role: string | null | undefined;
  teamId?: string;
  key?: TeamPermissionKey;
  access?: TeamPermissionGrantedAccess;
}): Promise<void> {
  if (isAgencyUserRole(params.role)) return;

  const linkedTeamIds = await teamIdsLinkedToPleskSite(params.siteId);
  const candidateIds = params.teamId
    ? linkedTeamIds.filter((id) => id === params.teamId)
    : linkedTeamIds;

  if (candidateIds.length === 0) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this resource",
    });
  }

  for (const teamId of candidateIds) {
    if (await userCanReadTeam(teamId, params.userId)) {
      if (params.key) {
        await assertTeamPermission({
          teamId,
          userId: params.userId,
          userRole: params.role,
          key: params.key,
          access: params.access ?? "read",
        });
      } else {
        await assertAnyTeamModulePermission({
          teamId,
          userId: params.userId,
          userRole: params.role,
          modules: ["hosting", "emails", "wordpress"],
          access: "read",
        });
      }
      return;
    }
  }

  throw new TRPCError({
    code: "FORBIDDEN",
    message: "You do not have access to this resource",
  });
}

async function readableTeamIds(userId: string): Promise<string[]> {
  const [memberships, ownedTeams] = await Promise.all([
    db
      .select({ teamId: teamMember.teamId })
      .from(teamMember)
      .where(eq(teamMember.userId, userId)),
    db
      .select({ id: team.id })
      .from(team)
      .where(eq(team.createdById, userId)),
  ]);
  return [...new Set([
    ...memberships.map((row) => row.teamId),
    ...ownedTeams.map((row) => row.id),
  ])];
}

/**
 * Null means HQ staff, who can open any hosting domain.
 * A customer receives the primary domains of teams they can read and
 * that granted the requested permission.
 */
export async function hostingDomainsForUser(params: {
  userId: string;
  role: string | null | undefined;
  key?: TeamPermissionKey;
  access?: TeamPermissionGrantedAccess;
}): Promise<string[] | null> {
  if (isAgencyUserRole(params.role)) return null;

  const teamIds = await readableTeamIds(params.userId);
  if (teamIds.length === 0) return [];

  const [clientRows, hostingRows] = await Promise.all([
    db
      .select({
        teamId: niscClientSubscription.teamId,
        domain: niscClientSubscription.primaryDomain,
      })
      .from(niscClientSubscription)
      .where(inArray(niscClientSubscription.teamId, teamIds)),
    db
      .select({
        teamId: hostingSubscription.teamId,
        domain: hostingSubscription.primaryDomain,
      })
      .from(hostingSubscription)
      .where(inArray(hostingSubscription.teamId, teamIds)),
  ]);

  const allowedTeams = new Set<string>();
  for (const teamId of teamIds) {
    try {
      if (params.key) {
        await assertTeamPermission({
          teamId,
          userId: params.userId,
          userRole: params.role,
          key: params.key,
          access: params.access ?? "read",
        });
      } else {
        await assertAnyTeamModulePermission({
          teamId,
          userId: params.userId,
          userRole: params.role,
          modules: ["hosting", "emails", "wordpress"],
          access: params.access ?? "read",
        });
      }
      allowedTeams.add(teamId);
    } catch (error) {
      if (error instanceof TRPCError && error.code === "FORBIDDEN") continue;
      throw error;
    }
  }

  const domains = new Set<string>();
  for (const row of [...clientRows, ...hostingRows]) {
    if (!row.teamId || !allowedTeams.has(row.teamId) || !row.domain) continue;
    const host = hostingHostname(row.domain);
    if (host) domains.add(host);
  }
  return [...domains];
}

export async function assertCanAccessHostingDomain(params: {
  domain: string;
  userId: string;
  role: string | null | undefined;
  key?: TeamPermissionKey;
  access?: TeamPermissionGrantedAccess;
}): Promise<void> {
  const domains = await hostingDomainsForUser(params);
  if (domains === null) return;
  if (domains.some((owned) => hostingDomainCovers(owned, params.domain))) return;
  throw new TRPCError({
    code: "FORBIDDEN",
    message: "You do not have access to this resource",
  });
}
