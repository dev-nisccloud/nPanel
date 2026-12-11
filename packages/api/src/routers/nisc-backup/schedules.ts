import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type NiscBackupListResponse, type Schedule } from "../../types/nisc-backup";
import { z } from "zod";
import { idSchema, niscBackupCall, listSchema } from "./_helpers";

export const niscBackupSchedulesRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<Schedule>>("listSchedules", input);
    }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<Schedule>("getSchedule", input);
    }),

  manage: niscBackupOwnerProcedure
    .input(z.object({
      action: z.enum(["create", "modify"]),
      _id: z.string().optional(),
      name: z.string().optional(),
      cron: z.string().optional(),
      enabled: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("manageSchedule", input);
    }),

  delete: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteSchedule", input);
    }),
});
