/**
 * Nisc Backup - JETAPI TypeScript Definitions
 */
/** JetBackup 5 Backup Contains flags (binary). Full account = 511. */
export var BackupContains;
(function (BackupContains) {
    BackupContains[BackupContains["PanelConfig"] = 1] = "PanelConfig";
    BackupContains[BackupContains["Homedir"] = 2] = "Homedir";
    BackupContains[BackupContains["Databases"] = 4] = "Databases";
    BackupContains[BackupContains["Emails"] = 8] = "Emails";
    BackupContains[BackupContains["CronJobs"] = 16] = "CronJobs";
    BackupContains[BackupContains["DnsZones"] = 32] = "DnsZones";
    BackupContains[BackupContains["SslCertificates"] = 64] = "SslCertificates";
    BackupContains[BackupContains["DatabaseUsers"] = 128] = "DatabaseUsers";
    BackupContains[BackupContains["FtpAccounts"] = 256] = "FtpAccounts";
    BackupContains[BackupContains["FullAccount"] = 511] = "FullAccount";
})(BackupContains || (BackupContains = {}));
/** JetBackup 5 backup structure. */
export var BackupStructure;
(function (BackupStructure) {
    BackupStructure[BackupStructure["Incremental"] = 1] = "Incremental";
    BackupStructure[BackupStructure["Archived"] = 2] = "Archived";
    BackupStructure[BackupStructure["Compressed"] = 4] = "Compressed";
})(BackupStructure || (BackupStructure = {}));
