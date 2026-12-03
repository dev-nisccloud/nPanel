export type NiscStorageConfig = {
    endpoint: string;
    region: string;
    accessKey: string;
    secretKey: string;
    clusterId: string | null;
    commercialCapacityBytes: bigint;
};
export declare function readNiscStorageConfig(): NiscStorageConfig;
