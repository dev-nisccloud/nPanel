const AUDIT_CHECK_LABEL = {
    no_title: "Pages without a title",
    no_description: "Pages without a meta description",
    no_h1_tag: "Pages without an H1 heading",
    no_image_alt: "Images without alt text",
    no_image_title: "Images without a title attribute",
    no_favicon: "No favicon",
    no_doctype: "Pages without a doctype",
    no_encoding_meta_tag: "Pages without a character encoding tag",
    no_content_encoding: "Pages served without compression",
    title_too_long: "Titles that are too long",
    title_too_short: "Titles that are too short",
    duplicate_title: "Duplicate titles",
    duplicate_description: "Duplicate meta descriptions",
    duplicate_content: "Duplicate page content",
    duplicate_title_tag: "More than one title tag on a page",
    duplicate_meta_tags: "Repeated meta tags on a page",
    irrelevant_title: "Titles that don't match the page content",
    irrelevant_description: "Descriptions that don't match the page content",
    irrelevant_meta_keywords: "Meta keywords that don't match the page content",
    low_content_rate: "Pages with little text compared to code",
    low_character_count: "Pages with very little text",
    low_readability_rate: "Pages that are hard to read",
    lorem_ipsum: "Placeholder (lorem ipsum) text",
    large_page_size: "Pages that are too large",
    small_page_size: "Pages that are almost empty",
    high_loading_time: "Slow pages",
    high_waiting_time: "Slow server responses",
    has_render_blocking_resources: "Render-blocking scripts or styles",
    is_broken: "Broken pages",
    broken_links: "Broken links",
    broken_resources: "Broken images, scripts or styles",
    is_4xx_code: "Pages returning a 4xx error",
    is_5xx_code: "Pages returning a 5xx error",
    is_redirect: "Redirected pages",
    redirect_chain: "Redirect chains",
    is_http: "Pages served over HTTP instead of HTTPS",
    https_to_http_links: "HTTPS pages linking to HTTP pages",
    canonical_to_redirect: "Canonical tags pointing to a redirect",
    canonical_to_broken: "Canonical tags pointing to a broken page",
    recursive_canonical: "Canonical tags pointing back and forth",
    has_meta_refresh_redirect: "Meta refresh redirects",
    deprecated_html_tags: "Outdated HTML tags",
    seo_friendly_url: "URLs that are not search friendly",
    is_orphan_page: "Pages nothing links to",
    has_frame: "Pages using frames",
    flash: "Pages using Flash",
};
const CONTENT_CHECKS = new Set([
    "no_title",
    "no_description",
    "no_h1_tag",
    "no_image_alt",
    "no_image_title",
    "title_too_long",
    "title_too_short",
    "duplicate_title",
    "duplicate_description",
    "duplicate_content",
    "irrelevant_title",
    "irrelevant_description",
    "irrelevant_meta_keywords",
    "low_content_rate",
    "low_character_count",
    "low_readability_rate",
    "lorem_ipsum",
]);
const LINK_CHECKS = new Set(["broken_links", "https_to_http_links", "is_orphan_page"]);
const KEY_BY_LABEL = new Map(Object.entries(AUDIT_CHECK_LABEL).map(([key, label]) => [label.toLowerCase(), key]));
function auditCheckKey(keyOrTitle) {
    const trimmed = keyOrTitle.trim();
    return KEY_BY_LABEL.get(trimmed.toLowerCase()) ?? trimmed.toLowerCase().replace(/[\s-]+/g, "_");
}
/** Recommendation category for an audit check, from the vendor key, an older stored title or its label. */
export function auditCheckCategory(keyOrTitle) {
    const key = auditCheckKey(keyOrTitle);
    if (CONTENT_CHECKS.has(key))
        return "content";
    if (LINK_CHECKS.has(key))
        return "link";
    return "technical";
}
/**
 * Plain-language title for an audit check. Accepts the vendor key (`no_image_alt`) or an older
 * stored title made from it (`no image alt`); unknown checks fall back to sentence case.
 */
export function auditCheckLabel(keyOrTitle) {
    const trimmed = keyOrTitle.trim();
    const known = AUDIT_CHECK_LABEL[auditCheckKey(trimmed)];
    if (known)
        return known;
    const words = trimmed.replace(/_/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}
