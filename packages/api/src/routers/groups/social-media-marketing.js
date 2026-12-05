import { router } from "../../trpc";
import { instagramRouter } from "../social-media-marketing/instagram";
import { linkedinRouter } from "../social-media-marketing/linkedin";
import { metaRouter } from "../social-media-marketing/meta";
export const socialMediaMarketingRouter = router({
    meta: metaRouter,
    linkedin: linkedinRouter,
    instagram: instagramRouter,
});
