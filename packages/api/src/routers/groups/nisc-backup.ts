import { router } from "../../trpc";
import { niscBackupAccountFiltersRouter } from "../nisc-backup/account-filters";
import { niscBackupAccountsRouter } from "../nisc-backup/accounts";
import { niscBackupAlertsRouter } from "../nisc-backup/alerts";
import { niscBackupBackupsRouter } from "../nisc-backup/backups";
import { niscBackupDashboardRouter } from "../nisc-backup/dashboard";
import { niscBackupDestinationsRouter } from "../nisc-backup/destinations";
import { niscBackupDownloadsRouter } from "../nisc-backup/downloads";
import { niscBackupFilePermissionsRouter } from "../nisc-backup/file-permissions";
import { niscBackupJobsRouter } from "../nisc-backup/jobs";
import { niscBackupLogsRouter } from "../nisc-backup/logs";
import { niscBackupPermissionsRouter } from "../nisc-backup/permissions";
import { niscBackupPluginsRouter } from "../nisc-backup/plugins";
import { niscBackupQueuesRouter } from "../nisc-backup/queues";
import { niscBackupRestoreConditionsRouter } from "../nisc-backup/restore-conditions";
import { niscBackupSchedulesRouter } from "../nisc-backup/schedules";
import { niscBackupSettingsRouter } from "../nisc-backup/settings";
import { niscBackupSystemRouter } from "../nisc-backup/system";

type NiscBackupProcedures = {
	dashboard: typeof niscBackupDashboardRouter;
	system: typeof niscBackupSystemRouter;
	accounts: typeof niscBackupAccountsRouter;
	jobs: typeof niscBackupJobsRouter;
	schedules: typeof niscBackupSchedulesRouter;
	accountFilters: typeof niscBackupAccountFiltersRouter;
	destinations: typeof niscBackupDestinationsRouter;
	queues: typeof niscBackupQueuesRouter;
	backups: typeof niscBackupBackupsRouter;
	downloads: typeof niscBackupDownloadsRouter;
	alerts: typeof niscBackupAlertsRouter;
	logs: typeof niscBackupLogsRouter;
	settings: typeof niscBackupSettingsRouter;
	permissions: typeof niscBackupPermissionsRouter;
	restoreConditions: typeof niscBackupRestoreConditionsRouter;
	filePermissions: typeof niscBackupFilePermissionsRouter;
	plugins: typeof niscBackupPluginsRouter;
};

export type NiscBackupRouter = ReturnType<typeof router<NiscBackupProcedures>>;

export const niscBackupRouter: NiscBackupRouter = router({
	dashboard: niscBackupDashboardRouter,
	system: niscBackupSystemRouter,
	accounts: niscBackupAccountsRouter,
	jobs: niscBackupJobsRouter,
	schedules: niscBackupSchedulesRouter,
	accountFilters: niscBackupAccountFiltersRouter,
	destinations: niscBackupDestinationsRouter,
	queues: niscBackupQueuesRouter,
	backups: niscBackupBackupsRouter,
	downloads: niscBackupDownloadsRouter,
	alerts: niscBackupAlertsRouter,
	logs: niscBackupLogsRouter,
	settings: niscBackupSettingsRouter,
	permissions: niscBackupPermissionsRouter,
	restoreConditions: niscBackupRestoreConditionsRouter,
	filePermissions: niscBackupFilePermissionsRouter,
	plugins: niscBackupPluginsRouter,
});
