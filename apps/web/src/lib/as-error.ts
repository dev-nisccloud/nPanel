export function asError(error: { message: string } | null | undefined): Error | null {
	if (!error) return null;
	return error instanceof Error ? error : new Error(error.message);
}
