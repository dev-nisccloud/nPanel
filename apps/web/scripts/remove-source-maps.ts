import { readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

/**
 * Deletes every `.map` file under `dir` and returns how many it removed.
 *
 * Source maps hold the app's original source. The Sentry plugin writes them so it can upload them,
 * and removes them only after a successful upload. If the upload does not happen (no token, or it
 * failed) they would stay in the folder the web server and the CDN publish. The build runs this
 * after the Sentry step so they are never published.
 */
export function removeSourceMaps(dir: string): number {
	let removed = 0;
	let entries;
	try {
		entries = readdirSync(dir, { withFileTypes: true });
	} catch {
		return 0;
	}
	for (const entry of entries) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			removed += removeSourceMaps(full);
		} else if (entry.name.endsWith(".map")) {
			rmSync(full, { force: true });
			removed += 1;
		}
	}
	return removed;
}
