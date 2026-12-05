import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type Alert, type NiscBackupListResponse } from "../../types/nisc-backup";
import { z } from "zod";
import {
  extractList,
  idSchema,
  jetBackupNewestFirst,
  niscBackupCall,
  listSchema,
  sortByDateDesc,
} from "./_helpers";

export const niscBackupAlertsRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      const data = await niscBackupCall<NiscBackupListResponse<Alert>>(
        "listAlerts",
        jetBackupNewestFirst(input, "created"),
      );
      const alerts = sortByDateDesc(
        extractList(data, ["alerts", "items"]) as Alert[],
        (alert) => alert.created ?? alert.date,
      );
      return { alerts, total: alerts.length };
    }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<Alert>("getAlert", input);
    }),

  clear: niscBackupOwnerProcedure
    .input(z.object({ _id: z.string().optional() }))
    .mutation(async ({ input }) => {
      return niscBackupCall("clearAlerts", input);
    }),
});
