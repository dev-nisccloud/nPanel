import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type AccountFilter, type AccountFilterGroup, type NiscBackupListResponse } from "../../types/nisc-backup";
import { z } from "zod";
import { idSchema, niscBackupCall, listSchema } from "./_helpers";

export const niscBackupAccountFiltersRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<AccountFilter>>("listAccountFilters", input);
    }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<AccountFilter>("getAccountFilter", input);
    }),

  manage: niscBackupOwnerProcedure
    .input(z.object({
      action: z.enum(["create", "modify"]),
      _id: z.string().optional(),
      name: z.string().optional(),
      group_id: z.string().optional(),
      rules: z.array(z.record(z.string(), z.unknown())).optional(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("manageAccountFilter", input);
    }),

  delete: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteAccountFilter", input);
    }),

  listGroups: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<AccountFilterGroup>>("listAccountFilterGroups", input);
    }),

  getGroup: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<AccountFilterGroup>("getAccountFilterGroups", input);
    }),
});
