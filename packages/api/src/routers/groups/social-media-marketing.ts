import { router } from "../../trpc";
import { instagramRouter } from "../social-media-marketing/instagram";
import { linkedinRouter } from "../social-media-marketing/linkedin";
import { metaRouter } from "../social-media-marketing/meta";

type SocialMediaMarketingProcedures = {
	meta: typeof metaRouter;
	linkedin: typeof linkedinRouter;
	instagram: typeof instagramRouter;
};

export type SocialMediaMarketingRouter = ReturnType<typeof router<SocialMediaMarketingProcedures>>;

export const socialMediaMarketingRouter: SocialMediaMarketingRouter = router({
	meta: metaRouter,
	linkedin: linkedinRouter,
	instagram: instagramRouter,
});
