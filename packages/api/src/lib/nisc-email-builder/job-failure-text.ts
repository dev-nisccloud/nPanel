const MAX_STORED = 500;
const MAX_RAW = 220;

/** Remove anything that looks like a provider key before the text is stored or shown. */
function scrub(text: string): string {
	return text
		.replace(/\br8_[A-Za-z0-9]{10,}\b/g, "[key]")
		.replace(/\b(Bearer|Token)\s+[A-Za-z0-9._-]{12,}/gi, "$1 [key]")
		.replace(/\s+/g, " ")
		.trim();
}

/**
 * Plain-language reason for a failed Email Builder job. The first sentence tells
 * the person what to do; the technical text follows so engineers can still see it.
 */
export function describeNebFailure(rawMessage: string): string {
	const raw = scrub(rawMessage || "Unknown error");
	const lower = raw.toLowerCase();

	if (/worker url not configured|cannot call localhost|qstash/.test(lower)) {
		return "The background worker for the Email Builder is not set up on this server, so the build never started.";
	}
	if (/\b402\b|insufficient credit|payment required|out of credit|billing/.test(lower)) {
		return "The AI provider account has run out of credit. Top it up, then try again.";
	}
	if (/\b401\b|\b403\b|unauthori[sz]ed|forbidden|invalid.{0,20}token|authentication/.test(lower)) {
		return "The AI provider did not accept our access key. The key on the server needs to be checked.";
	}
	if (/\b429\b|rate limit|too many requests|throttl/.test(lower)) {
		return "The AI provider is busy right now. Wait a minute and try again.";
	}
	if (/\b404\b.{0,60}(model|version)|model.{0,40}not found|no such model/.test(lower)) {
		return "The AI model this builder uses is no longer available from the provider.";
	}
	if (/enoent|no such file/.test(lower)) {
		return "A reference template file is missing from this release of the server.";
	}
	if (/timed? ?out|etimedout|econnreset|aborted|fetch failed|network/.test(lower)) {
		return "The AI provider took too long or the connection dropped. Try again.";
	}
	if (/did not return|empty (response|output)|unexpected token|json|parse/.test(lower)) {
		return "The AI answered in a format we could not read. Try again.";
	}
	return "The build stopped before an email could be produced.";
}

/** Value stored on `nebGenerationJob.errorMessage`: reason first, technical text after. */
export function buildNebFailureMessage(rawMessage: string): string {
	const raw = scrub(rawMessage || "Unknown error");
	const reason = describeNebFailure(rawMessage);
	const technical = raw.length > MAX_RAW ? `${raw.slice(0, MAX_RAW)}…` : raw;
	return `${reason} (${technical})`.slice(0, MAX_STORED);
}
