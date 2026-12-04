import { TRPCError } from "@trpc/server";
import * as crypto from "crypto";
import { and, count, desc, eq, ilike, inArray, ne } from "@npanel/db";
import { db } from "@npanel/db";
import { nameserver, nameserverGroup, tldSettings, tldSettingsActivityLog, } from "@npanel/db/schema/nameservers";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { findDefaultMargin, findOverrideByExtension, loadMarginMap, NEUTRAL_MARGIN_CONFIG, NEUTRAL_MARGIN_MAP, normalizeTldExtension, } from "../lib/tld-margin";
import { domainProviderAudienceFromContext } from "../lib/domain-provider-copy";
// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================
// Input schemas
const createTldSettingsSchema = z.object({
    name: z.string().min(1, "TLD setting name is required").max(100, "TLD setting name must be 100 characters or less"),
    nameserverGroupId: z.string().optional(),
    marginType: z.enum(["PERCENTAGE", "FIXED"]).optional(),
    percentageMargin: z.string().optional(),
    fixedMargin: z.string().optional(),
    roundOff: z.string().optional(),
});
const updateTldSettingsSchema = z.object({
    id: z.string(),
    name: z.string().min(1, "TLD setting name is required").max(100, "TLD setting name must be 100 characters or less").optional(),
    nameserverGroupId: z.string().optional(),
    marginType: z.enum(["PERCENTAGE", "FIXED"]).optional(),
    percentageMargin: z.string().optional(),
    fixedMargin: z.string().optional(),
    roundOff: z.string().optional(),
});
const deleteTldSettingsSchema = z.object({
    id: z.string(),
});
const getTldSettingsSchema = z.object({
    id: z.string(),
});
const listTldSettingsSchema = z.object({
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
    search: z.string().optional(),
    marginType: z.enum(["PERCENTAGE", "FIXED"]).optional(),
    nameserverGroupId: z.string().optional(),
});
const bulkDeleteTldSettingsSchema = z.object({
    ids: z.array(z.string()).min(1),
});
const setDefaultTldSettingsSchema = z.object({
    id: z.string(),
});
const getActivityLogsSchema = z.object({
    id: z.string(),
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
});
const extensionInputSchema = z.object({
    extension: z.string().min(1).max(100),
});
const upsertExtensionMarginSchema = z.object({
    extension: z.string().min(1).max(100),
    marginType: z.enum(["PERCENTAGE", "FIXED"]),
    percentageMargin: z.string().optional(),
    fixedMargin: z.string().optional(),
    roundOff: z.string().optional(),
});
const compactMarginConfigSchema = z.object({
    id: z.string().optional(),
    name: z.string().optional(),
    marginType: z.string().nullable(),
    percentageMargin: z.string().nullable(),
    fixedMargin: z.string().nullable(),
    roundOff: z.string().nullable(),
    isDefault: z.boolean().optional(),
});
// Response schemas
const nameserverGroupReferenceSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    isDefault: z.boolean(),
    nameservers: z.array(z.object({
        id: z.string(),
        name: z.string(),
        ipv4: z.string().nullable(),
        ipv6: z.string().nullable(),
    })),
});
const tldSettingResponseSchema = z.object({
    id: z.string(),
    name: z.string(),
    userId: z.string(),
    nameserverGroupId: z.string().nullable(),
    marginType: z.string().nullable(), // String instead of enum for API
    percentageMargin: z.string().nullable(),
    fixedMargin: z.string().nullable(),
    roundOff: z.string().nullable(),
    isDefault: z.boolean(),
    createdAt: z.date(),
    updatedAt: z.date(),
    nameserverGroup: nameserverGroupReferenceSchema.nullable(),
    _count: z.object({
        activityLogs: z.number(),
    }),
});
const tldSettingListResponseSchema = z.object({
    success: z.boolean(),
    data: z.array(tldSettingResponseSchema),
    pagination: z.object({
        total: z.number(),
        limit: z.number(),
        offset: z.number(),
        hasMore: z.boolean(),
    }),
});
const activityLogSchema = z.object({
    id: z.string(),
    userId: z.string(),
    tldSettingId: z.string(),
    action: z.string(),
    description: z.string().nullable(),
    metadata: z.any().nullable(),
    ipAddress: z.string().nullable(),
    userAgent: z.string().nullable(),
    createdAt: z.date(),
});
const activityLogsResponseSchema = z.object({
    success: z.boolean(),
    data: z.array(activityLogSchema),
    pagination: z.object({
        total: z.number(),
        limit: z.number(),
        offset: z.number(),
        hasMore: z.boolean(),
    }),
});
async function fetchNameserverGroupReference(groupId) {
    const [groupRow] = await db
        .select({
        id: nameserverGroup.id,
        name: nameserverGroup.name,
        description: nameserverGroup.description,
        isDefault: nameserverGroup.isDefault,
    })
        .from(nameserverGroup)
        .where(eq(nameserverGroup.id, groupId))
        .limit(1);
    if (!groupRow)
        return null;
    const nameservers = await db
        .select({
        id: nameserver.id,
        name: nameserver.name,
        ipv4: nameserver.ipv4,
        ipv6: nameserver.ipv6,
    })
        .from(nameserver)
        .where(eq(nameserver.nameserverGroupId, groupId))
        .orderBy(nameserver.createdAt);
    return {
        ...groupRow,
        nameservers,
    };
}
async function fetchTldSettingById(id) {
    const [row] = await db.select().from(tldSettings).where(eq(tldSettings.id, id)).limit(1);
    if (!row)
        return null;
    const [groupRef, logsCountRes] = await Promise.all([
        row.nameserverGroupId ? fetchNameserverGroupReference(row.nameserverGroupId) : Promise.resolve(null),
        db
            .select({ value: count() })
            .from(tldSettingsActivityLog)
            .where(eq(tldSettingsActivityLog.tldSettingId, id)),
    ]);
    return {
        id: row.id,
        name: row.name,
        userId: row.userId,
        nameserverGroupId: row.nameserverGroupId,
        marginType: row.marginType,
        percentageMargin: row.percentageMargin,
        fixedMargin: row.fixedMargin,
        roundOff: row.roundOff,
        isDefault: row.isDefault,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        nameserverGroup: groupRef,
        counts: {
            activityLogs: Number(logsCountRes[0]?.value ?? 0),
        },
    };
}
function getActor(ctx) {
    const userId = ctx.session?.user?.id;
    if (!userId) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be logged in" });
    }
    return { userId, role: ctx.session?.user?.role };
}
function isAgencyUserRole(role) {
    return role === "AGENCY_USER" || role === "AGENCY_ADMIN" || role === "AGENCY_SUPER_ADMIN";
}
function isAgencySuperAdminRole(role) {
    return role === "AGENCY_SUPER_ADMIN";
}
/**
 * Margins and the platform default are Nisc HQ business settings. A customer may keep their own
 * rows (for example a nameserver preference) but cannot set margins or make a row the default.
 */
function assertMarginWriteAllowed(actor, fields) {
    if (isAgencyUserRole(actor.role))
        return;
    const touchesMargin = fields.marginType !== undefined ||
        fields.percentageMargin !== undefined ||
        fields.fixedMargin !== undefined ||
        fields.roundOff !== undefined;
    if (touchesMargin) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only Nisc HQ staff can set margins",
        });
    }
}
function ensureOwnerOrSuperAdmin(params) {
    if (isAgencySuperAdminRole(params.actorRole))
        return;
    if (params.ownerUserId !== params.actorUserId) {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to modify this TLD setting",
        });
    }
}
function transformTldSetting(tldSetting) {
    return {
        id: tldSetting.id,
        name: tldSetting.name,
        userId: tldSetting.userId,
        nameserverGroupId: tldSetting.nameserverGroupId,
        marginType: tldSetting.marginType, // Convert enum to string
        percentageMargin: tldSetting.percentageMargin,
        fixedMargin: tldSetting.fixedMargin,
        roundOff: tldSetting.roundOff,
        isDefault: tldSetting.isDefault,
        createdAt: tldSetting.createdAt,
        updatedAt: tldSetting.updatedAt,
        nameserverGroup: tldSetting.nameserverGroup ? {
            id: tldSetting.nameserverGroup.id,
            name: tldSetting.nameserverGroup.name,
            description: tldSetting.nameserverGroup.description,
            isDefault: tldSetting.nameserverGroup.isDefault,
            nameservers: tldSetting.nameserverGroup.nameservers || [],
        } : null,
        _count: {
            activityLogs: tldSetting.counts.activityLogs ?? 0,
        },
    };
}
// ============================================================================
// ROUTER
// ============================================================================
export const tldSettingsRouter = router({
    // Create a new TLD setting
    create: protectedProcedure
        .input(createTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema,
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            assertMarginWriteAllowed(actor, input);
            // Validate margin fields based on margin type
            if (input.marginType === "PERCENTAGE" && !input.percentageMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Percentage margin is required when margin type is PERCENTAGE",
                });
            }
            if (input.marginType === "FIXED" && !input.fixedMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Fixed margin is required when margin type is FIXED",
                });
            }
            const normalizedName = normalizeTldExtension(input.name);
            if (!normalizedName) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "TLD setting name is required",
                });
            }
            // Check if TLD setting already exists for this user
            const [existingTld] = await db
                .select({ id: tldSettings.id })
                .from(tldSettings)
                .where(and(eq(tldSettings.name, normalizedName), eq(tldSettings.userId, userId)))
                .limit(1);
            if (existingTld) {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: `TLD setting for "${normalizedName}" already exists`,
                });
            }
            // Validate nameserver group if provided
            if (input.nameserverGroupId) {
                const groupScope = isAgencySuperAdminRole(actor.role)
                    ? eq(nameserverGroup.id, input.nameserverGroupId)
                    : and(eq(nameserverGroup.id, input.nameserverGroupId), eq(nameserverGroup.userId, userId));
                const [groupRow] = await db
                    .select({ id: nameserverGroup.id })
                    .from(nameserverGroup)
                    .where(groupScope)
                    .limit(1);
                if (!groupRow) {
                    throw new TRPCError({
                        code: "NOT_FOUND",
                        message: "Nameserver group not found",
                    });
                }
            }
            const now = new Date();
            const createdId = await db.transaction(async (tx) => {
                const id = crypto.randomUUID();
                await tx.insert(tldSettings).values({
                    id,
                    name: normalizedName,
                    userId,
                    nameserverGroupId: input.nameserverGroupId ?? null,
                    marginType: input.marginType ?? null,
                    percentageMargin: input.marginType === "PERCENTAGE" ? input.percentageMargin ?? null : null,
                    fixedMargin: input.marginType === "FIXED" ? input.fixedMargin ?? null : null,
                    roundOff: input.roundOff ?? null,
                    isDefault: false,
                    createdAt: now,
                    updatedAt: now,
                });
                await tx.insert(tldSettingsActivityLog).values({
                    id: crypto.randomUUID(),
                    userId,
                    tldSettingId: id,
                    action: "CREATE",
                    description: `Created TLD setting for "${normalizedName}"`,
                    metadata: null,
                    ipAddress: null,
                    userAgent: null,
                    createdAt: now,
                });
                return id;
            });
            const created = await fetchTldSettingById(createdId);
            if (!created) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Created TLD setting could not be fetched",
                });
            }
            return {
                success: true,
                data: transformTldSetting(created),
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error creating TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to create TLD setting",
            });
        }
    }),
    // Get a single TLD setting
    // Global settings - available to all users regardless of role
    get: protectedProcedure
        .input(getTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema,
    }))
        .query(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        try {
            const tldSetting = await fetchTldSettingById(input.id);
            if (!tldSetting) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "TLD setting not found",
                });
            }
            if (!isAgencyUserRole(actor.role) && tldSetting.userId !== actor.userId) {
                throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this TLD setting" });
            }
            return {
                success: true,
                data: transformTldSetting(tldSetting),
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error fetching TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to fetch TLD setting",
            });
        }
    }),
    // Get default TLD setting (P0-2: Optimized endpoint for pricing calculations)
    // This endpoint is optimized to fetch only the default setting, reducing payload by ~95%
    getDefault: protectedProcedure
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema.nullable(),
    }))
        .query(async ({ ctx }) => {
        // The real margin is a Nisc HQ business setting; customers get prices with it already applied.
        if (domainProviderAudienceFromContext(ctx) !== "agency") {
            return { success: true, data: null };
        }
        try {
            // Platform default margin for domain retail pricing: any row with isDefault=true.
            // End customers do not own TLD setting rows; the same global default is used for
            // storefront pricing as in publicPricing.getDefaultMarginConfig (no per-user filter).
            const [defaultRow] = await db
                .select({ id: tldSettings.id })
                .from(tldSettings)
                .where(eq(tldSettings.isDefault, true))
                .limit(1);
            const defaultSetting = defaultRow ? await fetchTldSettingById(defaultRow.id) : null;
            return {
                success: true,
                data: defaultSetting ? transformTldSetting(defaultSetting) : null,
            };
        }
        catch (error) {
            console.error("Error fetching default TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to fetch default TLD setting",
            });
        }
    }),
    /**
     * Resolve margin for a TLD extension: custom override if present, else platform default.
     * Also returns both rows so the UI can show "using default" vs "custom".
     */
    getForExtension: protectedProcedure
        .input(extensionInputSchema)
        .output(z.object({
        success: z.boolean(),
        data: z.object({
            extension: z.string(),
            isOverride: z.boolean(),
            resolved: compactMarginConfigSchema.nullable(),
            override: compactMarginConfigSchema.nullable(),
            default: compactMarginConfigSchema.nullable(),
        }),
    }))
        .query(async ({ ctx, input }) => {
        if (domainProviderAudienceFromContext(ctx) !== "agency") {
            return {
                success: true,
                data: {
                    extension: normalizeTldExtension(input.extension),
                    isOverride: false,
                    resolved: NEUTRAL_MARGIN_CONFIG,
                    override: null,
                    default: NEUTRAL_MARGIN_CONFIG,
                },
            };
        }
        try {
            const extension = normalizeTldExtension(input.extension);
            const [override, defaultConfig] = await Promise.all([
                findOverrideByExtension(extension),
                findDefaultMargin(),
            ]);
            return {
                success: true,
                data: {
                    extension,
                    isOverride: Boolean(override),
                    resolved: override ?? defaultConfig,
                    override,
                    default: defaultConfig,
                },
            };
        }
        catch (error) {
            console.error("Error resolving TLD margin for extension:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to resolve TLD margin for extension",
            });
        }
    }),
    /**
     * Compact map for client batch pricing: default + overrides keyed by normalized extension.
     */
    listMarginMap: protectedProcedure
        .output(z.object({
        success: z.boolean(),
        data: z.object({
            default: compactMarginConfigSchema.nullable(),
            overrides: z.record(z.string(), compactMarginConfigSchema),
        }),
    }))
        .query(async ({ ctx }) => {
        // Customers get a zero margin: prices they see already include the real one.
        if (domainProviderAudienceFromContext(ctx) !== "agency") {
            return { success: true, data: NEUTRAL_MARGIN_MAP };
        }
        try {
            const map = await loadMarginMap();
            return {
                success: true,
                data: {
                    default: map.default,
                    overrides: map.overrides,
                },
            };
        }
        catch (error) {
            console.error("Error listing TLD margin map:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to list TLD margin map",
            });
        }
    }),
    /**
     * Create or update a non-default per-extension margin override.
     */
    upsertExtensionMargin: protectedProcedure
        .input(upsertExtensionMarginSchema)
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema,
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            if (!isAgencyUserRole(actor.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can set per-TLD margins",
                });
            }
            if (input.marginType === "PERCENTAGE" && !input.percentageMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Percentage margin is required when margin type is PERCENTAGE",
                });
            }
            if (input.marginType === "FIXED" && !input.fixedMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Fixed margin is required when margin type is FIXED",
                });
            }
            const extension = normalizeTldExtension(input.extension);
            if (!extension) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Extension is required",
                });
            }
            const now = new Date();
            const percentageMargin = input.marginType === "PERCENTAGE" ? input.percentageMargin ?? null : null;
            const fixedMargin = input.marginType === "FIXED" ? input.fixedMargin ?? null : null;
            const roundOff = input.roundOff ?? null;
            // Platform-wide override by normalized name (pricing does not filter by user)
            const [existing] = await db
                .select()
                .from(tldSettings)
                .where(and(eq(tldSettings.isDefault, false), eq(tldSettings.name, extension)))
                .limit(1);
            let settingId;
            if (existing) {
                ensureOwnerOrSuperAdmin({
                    ownerUserId: existing.userId,
                    actorUserId: actor.userId,
                    actorRole: actor.role,
                });
                await db.transaction(async (tx) => {
                    await tx
                        .update(tldSettings)
                        .set({
                        marginType: input.marginType,
                        percentageMargin,
                        fixedMargin,
                        roundOff,
                        updatedAt: now,
                    })
                        .where(eq(tldSettings.id, existing.id));
                    await tx.insert(tldSettingsActivityLog).values({
                        id: crypto.randomUUID(),
                        userId,
                        tldSettingId: existing.id,
                        action: "UPDATE",
                        description: `Updated custom margin for ".${extension}"`,
                        metadata: null,
                        ipAddress: null,
                        userAgent: null,
                        createdAt: now,
                    });
                });
                settingId = existing.id;
            }
            else {
                settingId = crypto.randomUUID();
                await db.transaction(async (tx) => {
                    await tx.insert(tldSettings).values({
                        id: settingId,
                        name: extension,
                        userId,
                        nameserverGroupId: null,
                        marginType: input.marginType,
                        percentageMargin,
                        fixedMargin,
                        roundOff,
                        isDefault: false,
                        createdAt: now,
                        updatedAt: now,
                    });
                    await tx.insert(tldSettingsActivityLog).values({
                        id: crypto.randomUUID(),
                        userId,
                        tldSettingId: settingId,
                        action: "CREATE",
                        description: `Created custom margin for ".${extension}"`,
                        metadata: null,
                        ipAddress: null,
                        userAgent: null,
                        createdAt: now,
                    });
                });
            }
            const saved = await fetchTldSettingById(settingId);
            if (!saved) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Saved TLD margin could not be fetched",
                });
            }
            return {
                success: true,
                data: transformTldSetting(saved),
            };
        }
        catch (error) {
            if (error instanceof TRPCError)
                throw error;
            console.error("Error upserting extension margin:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to save extension margin",
            });
        }
    }),
    /**
     * Delete a per-extension override so pricing falls back to the platform default.
     */
    clearExtensionMargin: protectedProcedure
        .input(extensionInputSchema)
        .output(z.object({
        success: z.boolean(),
        message: z.string(),
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        try {
            if (!isAgencyUserRole(actor.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can clear per-TLD margins",
                });
            }
            const extension = normalizeTldExtension(input.extension);
            const [existing] = await db
                .select()
                .from(tldSettings)
                .where(and(eq(tldSettings.isDefault, false), eq(tldSettings.name, extension)))
                .limit(1);
            if (!existing) {
                return {
                    success: true,
                    message: `No custom margin found for ".${extension}"`,
                };
            }
            ensureOwnerOrSuperAdmin({
                ownerUserId: existing.userId,
                actorUserId: actor.userId,
                actorRole: actor.role,
            });
            await db.delete(tldSettings).where(eq(tldSettings.id, existing.id));
            return {
                success: true,
                message: `Custom margin for ".${extension}" cleared`,
            };
        }
        catch (error) {
            if (error instanceof TRPCError)
                throw error;
            console.error("Error clearing extension margin:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to clear extension margin",
            });
        }
    }),
    // List TLD settings
    // Global settings - available to all users regardless of role
    list: protectedProcedure
        .input(listTldSettingsSchema)
        .output(tldSettingListResponseSchema)
        .query(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        try {
            const conditions = [];
            if (!isAgencyUserRole(actor.role)) {
                conditions.push(eq(tldSettings.userId, actor.userId));
            }
            if (input.search) {
                conditions.push(ilike(tldSettings.name, `%${input.search}%`));
            }
            if (input.marginType) {
                conditions.push(eq(tldSettings.marginType, input.marginType));
            }
            if (input.nameserverGroupId) {
                conditions.push(eq(tldSettings.nameserverGroupId, input.nameserverGroupId));
            }
            const whereClause = conditions.length ? and(...conditions) : undefined;
            const [rows, totalRes] = await Promise.all([
                db
                    .select()
                    .from(tldSettings)
                    .where(whereClause)
                    .orderBy(desc(tldSettings.createdAt))
                    .limit(input.limit)
                    .offset(input.offset),
                db.select({ value: count() }).from(tldSettings).where(whereClause),
            ]);
            const hydrated = await Promise.all(rows.map(async (row) => {
                const full = await fetchTldSettingById(row.id);
                // should never be null since row exists
                return (full ?? {
                    id: row.id,
                    name: row.name,
                    userId: row.userId,
                    nameserverGroupId: row.nameserverGroupId,
                    marginType: row.marginType,
                    percentageMargin: row.percentageMargin,
                    fixedMargin: row.fixedMargin,
                    roundOff: row.roundOff,
                    isDefault: row.isDefault,
                    createdAt: row.createdAt,
                    updatedAt: row.updatedAt,
                    nameserverGroup: null,
                    counts: { activityLogs: 0 },
                });
            }));
            const total = Number(totalRes[0]?.value ?? 0);
            return {
                success: true,
                data: hydrated.map(transformTldSetting),
                pagination: {
                    total,
                    limit: input.limit,
                    offset: input.offset,
                    hasMore: input.offset + input.limit < total,
                },
            };
        }
        catch (error) {
            console.error("Error listing TLD settings:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to list TLD settings",
            });
        }
    }),
    // Update a TLD setting
    update: protectedProcedure
        .input(updateTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema,
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            assertMarginWriteAllowed(actor, input);
            // Check if TLD setting exists and actor can mutate it
            const [existingTld] = await db
                .select()
                .from(tldSettings)
                .where(eq(tldSettings.id, input.id))
                .limit(1);
            if (!existingTld) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "TLD setting not found",
                });
            }
            ensureOwnerOrSuperAdmin({
                ownerUserId: existingTld.userId,
                actorUserId: actor.userId,
                actorRole: actor.role,
            });
            // Validate margin fields based on margin type
            const marginType = input.marginType ?? existingTld.marginType;
            if (marginType === "PERCENTAGE" && !input.percentageMargin && !existingTld.percentageMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Percentage margin is required when margin type is PERCENTAGE",
                });
            }
            if (marginType === "FIXED" && !input.fixedMargin && !existingTld.fixedMargin) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Fixed margin is required when margin type is FIXED",
                });
            }
            // Validate nameserver group if provided
            if (input.nameserverGroupId) {
                const groupScope = isAgencySuperAdminRole(actor.role)
                    ? eq(nameserverGroup.id, input.nameserverGroupId)
                    : and(eq(nameserverGroup.id, input.nameserverGroupId), eq(nameserverGroup.userId, userId));
                const [groupRow] = await db
                    .select({ id: nameserverGroup.id })
                    .from(nameserverGroup)
                    .where(groupScope)
                    .limit(1);
                if (!groupRow) {
                    throw new TRPCError({
                        code: "NOT_FOUND",
                        message: "Nameserver group not found",
                    });
                }
            }
            const normalizedName = input.name !== undefined ? normalizeTldExtension(input.name) : undefined;
            if (input.name !== undefined && !normalizedName) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "TLD setting name is required",
                });
            }
            // Check for name conflicts if name is being changed
            if (normalizedName && normalizedName !== existingTld.name) {
                const [nameConflict] = await db
                    .select({ id: tldSettings.id })
                    .from(tldSettings)
                    .where(and(eq(tldSettings.name, normalizedName), eq(tldSettings.userId, userId), ne(tldSettings.id, input.id)))
                    .limit(1);
                if (nameConflict) {
                    throw new TRPCError({
                        code: "CONFLICT",
                        message: `TLD setting for "${normalizedName}" already exists`,
                    });
                }
            }
            const now = new Date();
            await db.transaction(async (tx) => {
                const updateData = {
                    updatedAt: now,
                };
                if (normalizedName !== undefined)
                    updateData.name = normalizedName;
                if (input.nameserverGroupId !== undefined)
                    updateData.nameserverGroupId = input.nameserverGroupId;
                if (input.marginType !== undefined)
                    updateData.marginType = input.marginType;
                if (input.roundOff !== undefined)
                    updateData.roundOff = input.roundOff;
                if (marginType === "PERCENTAGE") {
                    updateData.percentageMargin =
                        input.percentageMargin ?? existingTld.percentageMargin;
                    updateData.fixedMargin = null;
                }
                else if (marginType === "FIXED") {
                    updateData.fixedMargin = input.fixedMargin ?? existingTld.fixedMargin;
                    updateData.percentageMargin = null;
                }
                await tx
                    .update(tldSettings)
                    .set(updateData)
                    .where(eq(tldSettings.id, input.id));
                await tx.insert(tldSettingsActivityLog).values({
                    id: crypto.randomUUID(),
                    userId,
                    tldSettingId: input.id,
                    action: "UPDATE",
                    description: `Updated TLD setting for "${normalizedName ?? existingTld.name}"`,
                    metadata: null,
                    ipAddress: null,
                    userAgent: null,
                    createdAt: now,
                });
            });
            const updatedTld = await fetchTldSettingById(input.id);
            if (!updatedTld) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Updated TLD setting could not be fetched",
                });
            }
            return {
                success: true,
                data: transformTldSetting(updatedTld),
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error updating TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to update TLD setting",
            });
        }
    }),
    // Delete a TLD setting
    delete: protectedProcedure
        .input(deleteTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        message: z.string(),
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            // Check if TLD setting exists and actor can mutate it
            const [existingTld] = await db
                .select()
                .from(tldSettings)
                .where(eq(tldSettings.id, input.id))
                .limit(1);
            if (!existingTld) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "TLD setting not found",
                });
            }
            ensureOwnerOrSuperAdmin({
                ownerUserId: existingTld.userId,
                actorUserId: actor.userId,
                actorRole: actor.role,
            });
            const now = new Date();
            await db.transaction(async (tx) => {
                await tx
                    .delete(tldSettings)
                    .where(eq(tldSettings.id, input.id));
                await tx.insert(tldSettingsActivityLog).values({
                    id: crypto.randomUUID(),
                    userId,
                    tldSettingId: input.id,
                    action: "DELETE",
                    description: `Deleted TLD setting for "${existingTld.name}"`,
                    metadata: null,
                    ipAddress: null,
                    userAgent: null,
                    createdAt: now,
                });
            });
            return {
                success: true,
                message: "TLD setting deleted successfully",
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error deleting TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to delete TLD setting",
            });
        }
    }),
    // Get activity logs for a TLD setting
    getActivityLogs: protectedProcedure
        .input(getActivityLogsSchema)
        .output(activityLogsResponseSchema)
        .query(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        try {
            // Check if TLD setting exists and actor can read it
            const [existingTld] = await db
                .select({ id: tldSettings.id, userId: tldSettings.userId })
                .from(tldSettings)
                .where(eq(tldSettings.id, input.id))
                .limit(1);
            if (!existingTld) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "TLD setting not found",
                });
            }
            if (!isAgencyUserRole(actor.role) && existingTld.userId !== actor.userId) {
                throw new TRPCError({ code: "FORBIDDEN", message: "You do not have access to this TLD setting" });
            }
            const [logs, totalRes] = await Promise.all([
                db
                    .select()
                    .from(tldSettingsActivityLog)
                    .where(eq(tldSettingsActivityLog.tldSettingId, input.id))
                    .orderBy(desc(tldSettingsActivityLog.createdAt))
                    .limit(input.limit)
                    .offset(input.offset),
                db
                    .select({ value: count() })
                    .from(tldSettingsActivityLog)
                    .where(eq(tldSettingsActivityLog.tldSettingId, input.id)),
            ]);
            const total = Number(totalRes[0]?.value ?? 0);
            return {
                success: true,
                data: logs,
                pagination: {
                    total,
                    limit: input.limit,
                    offset: input.offset,
                    hasMore: input.offset + input.limit < total,
                },
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error fetching activity logs:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to fetch activity logs",
            });
        }
    }),
    // Bulk operations
    bulkDelete: protectedProcedure
        .input(bulkDeleteTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        message: z.string(),
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            // Check if all TLD settings exist and actor can mutate them
            const existingTlds = await db
                .select({ id: tldSettings.id, name: tldSettings.name, userId: tldSettings.userId })
                .from(tldSettings)
                .where(inArray(tldSettings.id, input.ids));
            if (existingTlds.length !== input.ids.length) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "One or more TLD settings not found",
                });
            }
            for (const tld of existingTlds) {
                ensureOwnerOrSuperAdmin({
                    ownerUserId: tld.userId,
                    actorUserId: actor.userId,
                    actorRole: actor.role,
                });
            }
            const now = new Date();
            await db.transaction(async (tx) => {
                await tx
                    .delete(tldSettings)
                    .where(inArray(tldSettings.id, input.ids));
                await tx.insert(tldSettingsActivityLog).values(existingTlds.map((tld) => ({
                    id: crypto.randomUUID(),
                    userId,
                    tldSettingId: tld.id,
                    action: "DELETE",
                    description: `Bulk deleted TLD setting for "${tld.name}"`,
                    metadata: null,
                    ipAddress: null,
                    userAgent: null,
                    createdAt: now,
                })));
            });
            return {
                success: true,
                message: `Successfully deleted ${existingTlds.length} TLD settings`,
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error bulk deleting TLD settings:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to bulk delete TLD settings",
            });
        }
    }),
    // Set a TLD setting as default
    setDefault: protectedProcedure
        .input(setDefaultTldSettingsSchema)
        .output(z.object({
        success: z.boolean(),
        data: tldSettingResponseSchema,
    }))
        .mutation(async ({ ctx, input }) => {
        const actor = getActor(ctx);
        const userId = actor.userId;
        try {
            // The default row sets platform margins and the nameservers new domains are given.
            if (!isAgencyUserRole(actor.role)) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only Nisc HQ staff can change the default TLD setting",
                });
            }
            // Check if TLD setting exists and actor can mutate it
            const [existingTldSetting] = await db
                .select({ id: tldSettings.id, name: tldSettings.name, userId: tldSettings.userId })
                .from(tldSettings)
                .where(eq(tldSettings.id, input.id))
                .limit(1);
            if (!existingTldSetting) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "TLD setting not found",
                });
            }
            ensureOwnerOrSuperAdmin({
                ownerUserId: existingTldSetting.userId,
                actorUserId: actor.userId,
                actorRole: actor.role,
            });
            const now = new Date();
            await db.transaction(async (tx) => {
                await tx
                    .update(tldSettings)
                    .set({ isDefault: false, updatedAt: now })
                    .where(isAgencySuperAdminRole(actor.role)
                    ? eq(tldSettings.isDefault, true)
                    : and(eq(tldSettings.userId, userId), eq(tldSettings.isDefault, true)));
                await tx
                    .update(tldSettings)
                    .set({ isDefault: true, updatedAt: now })
                    .where(eq(tldSettings.id, input.id));
                await tx.insert(tldSettingsActivityLog).values({
                    id: crypto.randomUUID(),
                    userId,
                    tldSettingId: input.id,
                    action: "SET_DEFAULT",
                    description: `Set TLD setting "${existingTldSetting.name}" as default`,
                    metadata: null,
                    ipAddress: null,
                    userAgent: null,
                    createdAt: now,
                });
            });
            const updatedTldSetting = await fetchTldSettingById(input.id);
            if (!updatedTldSetting) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Updated TLD setting could not be fetched",
                });
            }
            return {
                success: true,
                data: transformTldSetting(updatedTldSetting),
            };
        }
        catch (error) {
            if (error instanceof TRPCError) {
                throw error;
            }
            console.error("Error setting default TLD setting:", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to set default TLD setting",
            });
        }
    }),
});
