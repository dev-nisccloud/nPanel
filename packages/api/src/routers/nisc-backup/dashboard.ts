import { router, niscBackupAdminProcedure } from "../../trpc";
import { sendNiscBackupRequest } from "../../lib/nisc-backup/client";
import { type DashboardDetails, type SystemInfo } from "../../types/nisc-backup";
import { z } from "zod";
import { niscBackupCall } from "./_helpers";

export const niscBackupDashboardRouter = router({
  getDetails: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall<DashboardDetails>("getDashboardDetails");
  }),

  testConnection: niscBackupAdminProcedure.query(async () => {
    const result = await sendNiscBackupRequest<SystemInfo>("getInfo");
    return {
      success: result.success,
      message: result.message,
      timestamp: new Date().toISOString(),
      system: result.system ?? null,
      data: result.data,
    };
  }),

  getInfo: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall<SystemInfo>("getInfo");
  }),

  getStatistics: niscBackupAdminProcedure
    .input(z.object({
      range: z.string().optional().default("7d"),
    }))
    .query(async ({ input }) => {
      return niscBackupCall("getStatistics", { range: input.range });
    }),

  listShowcase: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listShowcase");
  }),
});
