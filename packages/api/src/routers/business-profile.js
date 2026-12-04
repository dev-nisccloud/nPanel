import { TRPCError } from "@trpc/server";
import { eq, inArray } from "@npanel/db";
import { db } from "@npanel/db";
import { user as userTable } from "@npanel/db/schema/auth";
import { team as teamTable } from "@npanel/db/schema/teams";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { businessProfileInput, missingEssentials } from "../lib/business-profile-rules";
import { BusinessProfileConflictError, getBusinessProfile, listBusinessProfileEvents, updateBusinessProfile, } from "../lib/business-profile-service";
import { assertTeamPermission, isAgencyUserRole, loadTeamPermissionContext, } from "../lib/team-permissions/assert";
const PERMISSION = "team_settings.business_profile";
async function teamBySlug(teamSlug) {
    const found = await db.query.team.findFirst({ where: eq(teamTable.slug, teamSlug), columns: { id: true } });
    if (!found)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
    return found.id;
}
/** Any member may read. A non-member gets NOT_FOUND so team slugs are not probed. */
async function assertCanRead(ctx, teamId) {
    if (isAgencyUserRole(ctx.session.user.role ?? undefined))
        return;
    const membership = await loadTeamPermissionContext({ teamId, userId: ctx.session.user.id });
    if (!membership)
        throw new TRPCError({ code: "NOT_FOUND", message: "Team not found." });
}
/** Editing needs a signed-in person with team_settings.business_profile write (owners have it). */
async function assertCanEdit(ctx, teamId) {
    if (ctx.apiKey) {
        throw new TRPCError({ code: "FORBIDDEN", message: "API keys cannot change the business profile." });
    }
    await assertCanRead(ctx, teamId);
    await assertTeamPermission({
        teamId,
        userId: ctx.session.user.id,
        userRole: ctx.session.user.role ?? undefined,
        key: PERMISSION,
        access: "write",
    });
}
async function canEdit(ctx, teamId) {
    try {
        await assertCanEdit(ctx, teamId);
        return true;
    }
    catch {
        return false;
    }
}
export const businessProfileRouter = router({
    get: protectedProcedure.input(z.object({ teamSlug: z.string().min(1) })).query(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanRead(ctx, teamId);
        const profile = await getBusinessProfile(teamId);
        const editor = profile.updatedById
            ? await db.query.user.findFirst({
                where: eq(userTable.id, profile.updatedById),
                columns: { name: true, email: true },
            })
            : null;
        return {
            profile,
            updatedBy: editor ?? null,
            missing: missingEssentials(profile),
            canEdit: await canEdit(ctx, teamId),
        };
    }),
    update: protectedProcedure
        .input(z.object({
        teamSlug: z.string().min(1),
        expectedVersion: z.number().int().min(0),
        profile: businessProfileInput,
    }))
        .mutation(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanEdit(ctx, teamId);
        try {
            return await updateBusinessProfile({
                teamId,
                actorId: ctx.session.user.id,
                expectedVersion: input.expectedVersion,
                input: input.profile,
            });
        }
        catch (err) {
            if (err instanceof BusinessProfileConflictError) {
                throw new TRPCError({ code: "CONFLICT", message: err.message });
            }
            throw err;
        }
    }),
    history: protectedProcedure.input(z.object({ teamSlug: z.string().min(1) })).query(async ({ ctx, input }) => {
        const teamId = await teamBySlug(input.teamSlug);
        await assertCanRead(ctx, teamId);
        const events = await listBusinessProfileEvents(teamId);
        const actorIds = [...new Set(events.map((e) => e.actorId).filter(Boolean))];
        const actors = actorIds.length
            ? await db
                .select({ id: userTable.id, name: userTable.name, email: userTable.email })
                .from(userTable)
                .where(inArray(userTable.id, actorIds))
            : [];
        const byId = new Map(actors.map((a) => [a.id, { name: a.name, email: a.email }]));
        return events.map((e) => ({ ...e, actor: e.actorId ? byId.get(e.actorId) ?? null : null }));
    }),
});
