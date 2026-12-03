/** No-op until TURNSTILE_SECRET_KEY is set, so forms keep working before keys exist. */
export declare function assertTurnstile(token: string | undefined, ip?: string | null): Promise<void>;
