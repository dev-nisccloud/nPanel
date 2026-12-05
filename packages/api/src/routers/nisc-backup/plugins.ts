import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type NiscBackupListResponse, type Plugin, type PluginPackage } from "../../types/nisc-backup";
import { z } from "zod";
import { idSchema, niscBackupCall, listSchema } from "./_helpers";

export const niscBackupPluginsRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<Plugin>>("listPlugins", input);
    }),

  listPackages: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<PluginPackage>>("listPluginPackages", input);
    }),

  listRepositories: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listRepositories");
  }),

  manageRepository: niscBackupOwnerProcedure
    .input(z.object({
      action: z.enum(["create", "modify"]),
      _id: z.string().optional(),
      url: z.string(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("manageRepositories", input);
    }),

  deleteRepository: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteRepository", input);
    }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<Plugin>("getPlugin", input);
    }),

  manage: niscBackupOwnerProcedure
    .input(z.object({
      _id: z.string(),
      enabled: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("managePlugin", input);
    }),

  install: niscBackupOwnerProcedure
    .input(z.object({
      package_id: z.string().optional(),
      zip_path: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("installPlugin", input);
    }),

  uninstall: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("uninstallPlugin", input);
    }),

  update: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("updatePlugin", input);
    }),

  listFiles: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listPluginFiles");
  }),

  manageSecurity: niscBackupOwnerProcedure
    .input(z.object({ enabled: z.number().optional() }))
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSecurityPlugin", input);
    }),
});
