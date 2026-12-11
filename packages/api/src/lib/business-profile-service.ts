import { randomUUID } from "node:crypto";
import { desc, eq, sql } from "@npanel/db";
import { db } from "@npanel/db";
import { businessProfile, businessProfileEvent } from "@npanel/db/schema";
import {
  EMPTY_BUSINESS_PROFILE,
  renderBusinessContext,
  type BusinessProfileData,
  type BusinessProfileInput,
} from "./business-profile-rules";

export class BusinessProfileConflictError extends Error {
  constructor(public readonly currentVersion: number) {
    super("Someone else changed the business profile. Reload it and try again.");
  }
}

type Row = typeof businessProfile.$inferSelect;

function toData(row: Row | undefined): BusinessProfileData {
  if (!row) return { ...EMPTY_BUSINESS_PROFILE };
  return {
    businessName: row.businessName,
    legalName: row.legalName,
    summary: row.summary,
    websiteUrl: row.websiteUrl,
    industry: row.industry,
    serviceAreas: row.serviceAreas,
    services: row.services,
    audiences: row.audiences,
    voice: row.voice,
    offers: row.offers,
    approvedClaims: row.approvedClaims,
    bannedClaims: row.bannedClaims,
    competitors: row.competitors,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    version: row.version,
  };
}

export async function getBusinessProfile(teamId: string): Promise<BusinessProfileData & { updatedAt: Date | null; updatedById: string | null }> {
  const [row] = await db.select().from(businessProfile).where(eq(businessProfile.teamId, teamId)).limit(1);
  return { ...toData(row), updatedAt: row?.updatedAt ?? null, updatedById: row?.updatedById ?? null };
}

/** Prompt-ready business context for Zepo, SEO and Outreach. Read-only. */
export async function getBusinessContext(teamId: string): Promise<{ version: number; text: string }> {
  const profile = await getBusinessProfile(teamId);
  return { version: profile.version, text: renderBusinessContext(profile) };
}

/**
 * Saves a change made by a person. `expectedVersion` is the version the editor loaded (0 when no
 * profile existed); a stale version is refused instead of overwriting someone else's edit.
 * Fields left undefined keep their current value.
 */
export async function updateBusinessProfile(params: {
  teamId: string;
  actorId: string;
  expectedVersion: number;
  input: BusinessProfileInput;
}): Promise<BusinessProfileData> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`business_profile:${params.teamId}`}))`);
    const [existing] = await tx
      .select()
      .from(businessProfile)
      .where(eq(businessProfile.teamId, params.teamId))
      .limit(1);
    const before = toData(existing);
    if (before.version !== params.expectedVersion) throw new BusinessProfileConflictError(before.version);

    const defined = Object.fromEntries(
      Object.entries(params.input).filter(([, v]) => v !== undefined),
    ) as Partial<BusinessProfileData>;
    const { version: _ignored, ...beforeFields } = before;
    const nextFields = { ...beforeFields, ...defined };
    const nextVersion = before.version + 1;
    const now = new Date();

    if (existing) {
      await tx
        .update(businessProfile)
        .set({ ...nextFields, version: nextVersion, updatedById: params.actorId, updatedAt: now })
        .where(eq(businessProfile.id, existing.id));
    } else {
      await tx.insert(businessProfile).values({
        id: randomUUID(),
        teamId: params.teamId,
        ...nextFields,
        version: nextVersion,
        updatedById: params.actorId,
        createdAt: now,
        updatedAt: now,
      });
    }

    const after = { ...nextFields, version: nextVersion };
    await tx.insert(businessProfileEvent).values({
      id: randomUUID(),
      teamId: params.teamId,
      actorId: params.actorId,
      version: nextVersion,
      before: existing ? before : null,
      after,
      createdAt: now,
    });
    return after;
  });
}

export async function listBusinessProfileEvents(teamId: string, limit = 20) {
  return db
    .select({
      id: businessProfileEvent.id,
      actorId: businessProfileEvent.actorId,
      version: businessProfileEvent.version,
      before: businessProfileEvent.before,
      after: businessProfileEvent.after,
      createdAt: businessProfileEvent.createdAt,
    })
    .from(businessProfileEvent)
    .where(eq(businessProfileEvent.teamId, teamId))
    .orderBy(desc(businessProfileEvent.createdAt))
    .limit(limit);
}
