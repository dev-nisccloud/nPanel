import { TRPCError } from "@trpc/server";
import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { niscBackupCall } from "./_helpers";

export const niscBackupSystemRouter = router({
  getMasterEncryptionKey: niscBackupOwnerProcedure.query(async () => {
    return niscBackupCall("getMasterEncryptionKey");
  }),

  /** Never forwarded to JetBackup. A factory reset is done on the server by its owner, not through nPanel. */
  factoryReset: niscBackupOwnerProcedure.mutation(async () => {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Factory reset is disabled in nPanel.",
    });
  }),

  exitDisasterRecovery: niscBackupOwnerProcedure.mutation(async () => {
    return niscBackupCall("exitDisasterRecovery");
  }),

  approveAgreement: niscBackupOwnerProcedure.mutation(async () => {
    return niscBackupCall("approveAgreement");
  }),

  approveShowcase: niscBackupAdminProcedure.mutation(async () => {
    return niscBackupCall("approveShowcase");
  }),

  listShowcase: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listShowcase");
  }),
});
