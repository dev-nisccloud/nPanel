/**
 * Checks a file before it is written onto a customer website.
 * PHP and ordinary HTML stay allowed. A program, or a page that posts a
 * password to another website, is refused.
 */

const BLOCKED_EXTENSIONS = new Set([
	"apk",
	"bat",
	"cmd",
	"com",
	"dll",
	"exe",
	"gadget",
	"hta",
	"img",
	"iso",
	"jar",
	"jse",
	"lnk",
	"msc",
	"msi",
	"pif",
	"ps1",
	"reg",
	"scr",
	"vbe",
	"vbs",
	"wsf",
	"wsh",
]);

const PAGE_EXTENSIONS = new Set(["html", "htm", "shtml", "xhtml", "php", "phtml"]);

const PROGRAM_MESSAGE = "This file type cannot be published on a website.";
const PASSWORD_PAGE_MESSAGE =
	"This page sends a password to another website, so it was not published.";

function fileName(remotePath: string): string {
	const normalized = remotePath.replace(/\\/g, "/");
	const base = normalized.split("/").pop() ?? "";
	return base;
}

function extensions(name: string): string[] {
	const parts = name.toLowerCase().split(".");
	return parts.length < 2 ? [] : parts.slice(1).filter((part) => part.length > 0);
}

/** A name that must not be stored on a website. Returns the public reason. */
export function blockedUploadName(remotePath: string): string | null {
	const name = fileName(remotePath);
	if (!name || name.includes("\0")) return PROGRAM_MESSAGE;
	for (const extension of extensions(name)) {
		if (BLOCKED_EXTENSIONS.has(extension)) return PROGRAM_MESSAGE;
	}
	return null;
}

export function pageNeedsContentCheck(remotePath: string): boolean {
	const parts = extensions(fileName(remotePath));
	const last = parts[parts.length - 1];
	return last != null && PAGE_EXTENSIONS.has(last);
}

/**
 * Refuse a page that collects a password and posts it to an absolute http(s)
 * address. A relative form, including WordPress, is left alone.
 */
export function blockedPageContent(remotePath: string, sample: string): string | null {
	if (!pageNeedsContentCheck(remotePath) || !sample) return null;
	if (!/type\s*=\s*["']password["']/i.test(sample) && !/\btype\s*=\s*password\b/i.test(sample)) {
		return null;
	}
	const actions = sample.matchAll(/<form\b[^>]*\baction\s*=\s*["']([^"']+)["']/gi);
	for (const match of actions) {
		const action = match[1]?.trim() ?? "";
		if (/^https?:\/\//i.test(action)) return PASSWORD_PAGE_MESSAGE;
	}
	return null;
}
