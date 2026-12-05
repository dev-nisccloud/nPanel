import { router } from "../../trpc";
import { supportGuestRouter } from "../support-guest";
export const supportRouter = router({
    guest: supportGuestRouter,
});
