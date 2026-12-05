/** Hide a password that was still present in a request address before it is written to the log. */
export function redactRequestLog(message: string): string {
	let text = message;
	try {
		text = decodeURIComponent(message);
	} catch {
		text = message;
	}
	return text.replace(
		/("(?:password|ftp_password|ftpPassword)"\s*:\s*")[^"]*"/gi,
		'$1[redacted]"',
	);
}
