/**
 * Allowlist for Zeepo AI attachment / reference / edit image URLs.
 * The server fetches these, so only our public image host is accepted.
 * A data URL is allowed for an in-browser mask; it is not a remote request.
 */
import { TRPCError } from "@trpc/server";
const ZEEPO_AI_IMAGE_HOST = "storage.nisccloud.com";
/** data: URLs are allowed for in-browser masks (base64), not for remote SSRF. */
export function isZeepoAiDataImageUrl(url) {
    return /^data:image\/[a-z0-9.+-]+;base64,/i.test(url.trim());
}
export function isAllowedZeepoAiMediaUrl(url) {
    const trimmed = url.trim();
    if (!trimmed)
        return false;
    if (isZeepoAiDataImageUrl(trimmed))
        return true;
    let target;
    try {
        target = new URL(trimmed);
    }
    catch {
        return false;
    }
    if (target.protocol !== "https:")
        return false;
    if (target.username || target.password)
        return false;
    if (target.port && target.port !== "443")
        return false;
    const host = target.hostname.toLowerCase().replace(/\.$/, "");
    return host === ZEEPO_AI_IMAGE_HOST;
}
export function assertAllowedZeepoAiMediaUrl(url, label = "Image URL") {
    if (!isAllowedZeepoAiMediaUrl(url)) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: `${label} must be a trusted storage URL.`,
        });
    }
}
