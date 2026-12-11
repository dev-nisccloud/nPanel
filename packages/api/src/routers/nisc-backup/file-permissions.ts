import { router, niscBackupAdminProcedure, niscBackupOwnerProcedure } from "../../trpc";
import { type FilePermission, type NiscBackupListResponse } from "../../types/nisc-backup";
import { idSchema, niscBackupCall, listSchema } from "./_helpers";

export const niscBackupFilePermissionsRouter = router({
  list: niscBackupAdminProcedure
    .input(listSchema)
    .query(async ({ input }) => {
      return niscBackupCall<NiscBackupListResponse<FilePermission>>("listFilePermissions", input);
    }),

  get: niscBackupAdminProcedure
    .input(idSchema)
    .query(async ({ input }) => {
      return niscBackupCall<FilePermission>("getFilePermission", input);
    }),

  delete: niscBackupOwnerProcedure
    .input(idSchema)
    .mutation(async ({ input }) => {
      return niscBackupCall("deleteFilePermission", input);
    }),
});
