/** Recommendation category for an audit check, from the vendor key, an older stored title or its label. */
export declare function auditCheckCategory(keyOrTitle: string): "content" | "link" | "technical";
/**
 * Plain-language title for an audit check. Accepts the vendor key (`no_image_alt`) or an older
 * stored title made from it (`no image alt`); unknown checks fall back to sentence case.
 */
export declare function auditCheckLabel(keyOrTitle: string): string;
