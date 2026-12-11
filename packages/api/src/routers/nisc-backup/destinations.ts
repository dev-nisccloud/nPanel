import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type Destination, type NiscBackupListResponse } from "../../types/nisc-backup";
import { z } from "zod";
import { idSchema, niscBackupCall, listSchema } from "./_helpers";

export const niscBackupDestinationsRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<Destination>>("listDestinations", input);
    }),

  listTypes: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listDestinationsTypes");
  }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<Destination>("getDestination", input);
    }),

  manage: niscBackupOwnerProcedure
    .input(z.object({
      action: z.enum(["create", "modify"]),
      _id: z.string().optional(),
      name: z.string().optional(),
      type: z.string().optional(),
      threads: z.number().optional(),
      disk_limit: z.number().optional(),
      options: z.record(z.string(), z.unknown()).optional(),
      dr: z.number().optional(),
      readonly: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return niscBackupCall("manageDestination", input);
    }),

  delete: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteDestination", input);
    }),

  validate: niscBackupAdminProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("validateDestination", input);
    }),

  reindex: niscBackupAdminProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("reindexDestination", input);
    }),

  runIntegrityCheck: niscBackupAdminProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("runIntegrityCheck", input);
    }),
});
