import { TRPCError } from "@trpc/server";
import { and, eq } from "@npanel/db";
import { db } from "@npanel/db";
import { teamMember, teamMemberPermission } from "@npanel/db/schema/teams";
import { TEAM_PERMISSION_KEY_SET, accessSatisfies, allWritePermissions, } from "./catalog";
export const AGENCY_USER_ROLES = [
    "AGENCY_USER",
    "AGENCY_ADMIN",
    "AGENCY_SUPER_ADMIN",
];
export function isAgencyUserRole(role) {
    return AGENCY_USER_ROLES.includes((role ?? ""));
}
function emptyPermissionMap() {
    return {};
}
export async function loadTeamPermissionContext(params) {
    const membership = await db.query.teamMember.findFirst({
        where: and(eq(teamMember.teamId, params.teamId), eq(teamMember.userId, params.userId)),
        columns: { id: true, role: true },
    });
    if (!membership)
        return null;
    const isOwner = membership.role === "OWNER";
    if (isOwner) {
        return {
            teamId: params.teamId,
            memberId: membership.id,
            role: membership.role,
            isOwner: true,
            permissions: allWritePermissions(),
        };
    }
    const rows = await db
        .select({
        permissionKey: teamMemberPermission.permissionKey,
        access: teamMemberPermission.access,
    })
        .from(teamMemberPermission)
        .where(eq(teamMemberPermission.teamMemberId, membership.id));
    const permissions = emptyPermissionMap();
    for (const row of rows) {
        if (!TEAM_PERMISSION_KEY_SET.has(row.permissionKey))
            continue;
        if (row.access !== "read" && row.access !== "write")
            continue;
        permissions[row.permissionKey] = row.access;
    }
    return {
        teamId: params.teamId,
        memberId: membership.id,
        role: membership.role,
        isOwner: false,
        permissions,
    };
}
export function contextHasPermission(ctx, key, access) {
    if (ctx.isOwner)
        return true;
    return accessSatisfies(ctx.permissions[key], access);
}
export function contextHasModulePermission(ctx, modulePrefix, access) {
    if (ctx.isOwner)
        return true;
    const prefix = modulePrefix.endsWith(".") ? modulePrefix : `${modulePrefix}.`;
    for (const [key, granted] of Object.entries(ctx.permissions)) {
        if (!key.startsWith(prefix))
            continue;
        if (accessSatisfies(granted, access))
            return true;
    }
    return false;
}
export async function assertTeamPermission(params) {
    if (isAgencyUserRole(params.userRole)) {
        return {
            teamId: params.teamId,
            memberId: "",
            role: "AGENCY",
            isOwner: true,
            permissions: allWritePermissions(),
        };
    }
    const ctx = await loadTeamPermissionContext({
        teamId: params.teamId,
        userId: params.userId,
    });
    if (!ctx) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this team",
        });
    }
    if (!contextHasPermission(ctx, params.key, params.access)) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to perform this action",
        });
    }
    return ctx;
}
export async function assertTeamModulePermission(params) {
    if (isAgencyUserRole(params.userRole)) {
        return {
            teamId: params.teamId,
            memberId: "",
            role: "AGENCY",
            isOwner: true,
            permissions: allWritePermissions(),
        };
    }
    const ctx = await loadTeamPermissionContext({
        teamId: params.teamId,
        userId: params.userId,
    });
    if (!ctx) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this team",
        });
    }
    if (!contextHasModulePermission(ctx, params.module, params.access)) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to perform this action",
        });
    }
    return ctx;
}
export async function assertAnyTeamPermission(params) {
    if (isAgencyUserRole(params.userRole)) {
        return {
            teamId: params.teamId,
            memberId: "",
            role: "AGENCY",
            isOwner: true,
            permissions: allWritePermissions(),
        };
    }
    const ctx = await loadTeamPermissionContext({
        teamId: params.teamId,
        userId: params.userId,
    });
    if (!ctx) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this team",
        });
    }
    const allowed = params.keys.some((key) => contextHasPermission(ctx, key, params.access));
    if (!allowed) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to perform this action",
        });
    }
    return ctx;
}
export async function assertAnyTeamModulePermission(params) {
    if (isAgencyUserRole(params.userRole)) {
        return {
            teamId: params.teamId,
            memberId: "",
            role: "AGENCY",
            isOwner: true,
            permissions: allWritePermissions(),
        };
    }
    const ctx = await loadTeamPermissionContext({
        teamId: params.teamId,
        userId: params.userId,
    });
    if (!ctx) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have access to this team",
        });
    }
    const allowed = params.modules.some((module) => contextHasModulePermission(ctx, module, params.access));
    if (!allowed) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to perform this action",
        });
    }
    return ctx;
}
