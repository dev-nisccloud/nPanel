export const STAGING_HOST = "staging.nisccloud.com";

export function isStagingHost(host: string | null | undefined): boolean {
  return (host ?? "").split(":")[0]?.toLowerCase() === STAGING_HOST;
}
