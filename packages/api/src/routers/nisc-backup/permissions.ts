import { router, niscBackupAdminProcedure } from "../../trpc";
import { niscBackupCall } from "./_helpers";

export const niscBackupPermissionsRouter = router({
  list: niscBackupAdminProcedure.query(async () => {
    return niscBackupCall("listPermissions");
  }),
});
