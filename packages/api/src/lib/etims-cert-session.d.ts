import { type EtimsClientConfig, type EtimsOscuClient, type EtimsOscuHeaders } from "./etims-client";
export type EtimsCertEnv = {
    envPath: string;
    tin: string;
    integratorPin: string;
    bhfId: string;
    dvcSrlNo: string;
    tisName: string;
    tisVersion: string;
    /** Optional. Sandbox 902 often returns data:null — reuse this instead of the live DB. */
    storedCmcKey: string | null;
    clientConfig: EtimsClientConfig;
};
type CertRuntime = {
    fingerprint: string;
    env: EtimsCertEnv;
    client: EtimsOscuClient;
    cmcKey: string | null;
};
/** Resolve apps/server/.env.etims-certification without touching process.env or the live .env. */
export declare function resolveEtimsCertEnvPath(): string;
export declare function loadEtimsCertEnv(): EtimsCertEnv;
/** Isolated runtime: cert env file + in-memory cmcKey. No DB, no Redis, no live process.env OAuth. */
export declare function getEtimsCertRuntime(): CertRuntime;
export declare function setEtimsCertCmcKey(cmcKey: string): void;
/** 902 returns data:null. Reuse cert-local key (body → env → session file → memory), never live DB. */
export declare function resolveReusedCmcKey(opts: {
    bodyKey?: string | null;
    env: EtimsCertEnv;
    memoryKey: string | null;
}): string | null;
export declare function extractResultCd(result: unknown): string | null;
export declare function extractCmcKey(result: unknown): string | null;
export declare function getEtimsCertOscu(): {
    client: EtimsOscuClient;
    oscu: EtimsOscuHeaders;
    env: EtimsCertEnv;
};
export {};
