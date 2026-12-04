function trpcErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("data" in error)) return undefined;
  const data = error.data;
  if (!data || typeof data !== "object" || !("code" in data)) return undefined;
  return typeof data.code === "string" ? data.code : undefined;
}

export const niscBackupQueryOptions = {
  staleTime: 5 * 60 * 1000,
  gcTime: 15 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: (failureCount: number, error: unknown) => {
    const code = trpcErrorCode(error);
    if (code === "UNAUTHORIZED" || code === "TOO_MANY_REQUESTS" || code === "SERVICE_UNAVAILABLE") {
      return false;
    }
    return failureCount < 2;
  },
  retryDelay: (attemptIndex: number) => Math.min(3000 * (attemptIndex + 1), 30000),
};
