export type FolderCapability = "list" | "get" | "put" | "delete";
export type FolderGrant = {
    prefix: string;
    canList: boolean;
    canGet: boolean;
    canPut: boolean;
    canDelete: boolean;
};
export declare function grantAllows(grants: readonly FolderGrant[], capability: FolderCapability, objectKey: string): boolean;
/** `s3` lists that prefix. `synthetic` shows only the next folder the member was granted. */
export declare function listAccess(grants: readonly FolderGrant[], prefix: string): "s3" | "synthetic" | "none";
export declare function syntheticFolders(grants: readonly FolderGrant[], prefix: string): string[];
export declare function capabilitiesAt(grants: readonly FolderGrant[], prefix: string): Omit<FolderGrant, "prefix">;
export declare function grantCoversPrefix(grants: readonly FolderGrant[], prefix: string): boolean;
