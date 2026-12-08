ALTER TABLE "seo_fix" DROP CONSTRAINT "seo_fix_type_check";
--> statement-breakpoint
ALTER TABLE "seo_fix" ADD CONSTRAINT "seo_fix_type_check" CHECK ("seo_fix"."fix_type" IN ('page_title', 'meta_description', 'image_alt', 'page_h1', 'redirect', 'internal_link', 'https', 'canonical', 'duplicate_title', 'duplicate_description', 'duplicate_content', 'broken_link', 'redirect_link', 'http_link', 'meta_refresh', 'page_url', 'broken_page', 'duplicate_meta', 'placeholder'));
