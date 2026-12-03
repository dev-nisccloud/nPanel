export type PleskDatabaseType = "mysql" | "postgresql" | "mssql" | string;
export interface PleskDatabase {
    id: number;
    name: string;
    type: PleskDatabaseType;
    status?: string;
    webspaceId?: number;
    dbServerId?: number;
    /** From get-db `default-user-id`. Not the database server administrator. */
    defaultUserId: number | null;
    /**
     * Per-database size in bytes when get-db includes one.
     * The documented get-db response has no size node, so this stays null.
     */
    sizeBytes: number | null;
}
export interface PleskDatabaseUser {
    id: number;
    login: string;
    dbId?: number;
}
export declare function getSharedHostingDbHost(): string;
export declare function portForDatabaseType(type: string | undefined): number;
export declare function isMysqlFamily(type: string | undefined): boolean;
export declare function generateDatabasePassword(): string;
export declare function fetchPleskDatabasesBySiteId(siteId: number): Promise<PleskDatabase[]>;
export declare function fetchPleskDatabaseById(siteId: number, databaseId: number): Promise<PleskDatabase>;
export declare function fetchPleskDatabaseUsers(databaseId: number): Promise<PleskDatabaseUser[]>;
export declare function fetchPleskDefaultUserId(databaseId: number): Promise<number | null>;
export declare function addPleskDatabaseUser(params: {
    databaseId: number;
    login: string;
    password: string;
}): Promise<number>;
export declare function setPleskDefaultDatabaseUser(databaseId: number, userId: number): Promise<void>;
export declare function setPleskDatabaseUser(params: {
    userId: number;
    password?: string;
    passwordType?: "plain" | "crypt";
    role?: "readWrite" | "readOnly" | "writeOnly";
    acl?: string[];
    allowAccessFrom?: string[];
}): Promise<{
    xml: string;
    parsed: Record<string, unknown>;
}>;
/**
 * Customer-facing engine. Plesk XML API has no `mariadb` type: MariaDB is
 * created and listed as `mysql` (Creating Databases, Obsidian XML API).
 * A version string that names MySQL and not MariaDB is labeled MySQL.
 */
export declare function databaseEnginePresentation(pleskType: string | undefined, version: string | null): {
    engine: "mariadb" | "postgresql" | "mysql" | "other";
    engineLabel: string;
    pleskType: "mysql" | "postgresql";
} | null;
export interface PleskDatabaseEngineOption {
    id: "mariadb" | "postgresql" | "mysql";
    /** Value sent in add-db `<type>`. MariaDB uses `mysql`. */
    pleskType: "mysql" | "postgresql";
    label: string;
    serverId: number;
    port: number;
    /** Null when db_server/get does not include a version node. */
    version: string | null;
}
export interface PleskDatabaseUserSummary {
    id: number;
    login: string;
}
export interface PleskDatabaseCatalogEntry {
    id: number;
    name: string;
    type: string;
    status?: string;
    webspaceId?: number;
    dbServerId?: number;
    engine: "mariadb" | "postgresql" | "mysql" | "other";
    engineLabel: string;
    version: string | null;
    sizeBytes: number | null;
    port: number;
    localHost: string;
    remoteHost: string;
    users: PleskDatabaseUserSummary[];
    defaultUserId: number | null;
}
export interface PleskDatabaseCatalog {
    engines: PleskDatabaseEngineOption[];
    databases: PleskDatabaseCatalogEntry[];
    /**
     * Combined database disk usage for the subscription, from webspace disk_usage.
     * This is not a per-database size.
     */
    subscriptionDatabaseBytes: number | null;
}
export declare function listProvisionableDatabaseEngines(siteId: number): Promise<PleskDatabaseEngineOption[]>;
export declare function fetchPleskDatabaseUsersForDatabases(databaseIds: number[]): Promise<PleskDatabaseUser[]>;
export declare function listPleskDatabaseCatalog(siteId: number): Promise<PleskDatabaseCatalog>;
export declare function assertDatabaseEngineAllowed(params: {
    siteId: number;
    engine?: "mariadb" | "postgresql" | "mysql";
    type?: "mysql" | "postgresql" | "mssql";
}): Promise<PleskDatabaseEngineOption>;
export declare function deletePleskDatabase(databaseId: number): Promise<void>;
export declare function getPleskDatabaseConnectionInfo(params: {
    siteId: number;
    databaseId: number;
}): Promise<{
    databaseId: number;
    name: string;
    type: string;
    engine: "mysql" | "mariadb" | "postgresql" | "other";
    engineLabel: string;
    version: string | null;
    sizeBytes: number | null;
    localHost: string;
    remoteHost: string;
    port: number;
    users: PleskDatabaseUserSummary[];
    defaultUserId: number | null;
    defaultUserLogin: string | null;
}>;
