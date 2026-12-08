import { router } from "../../trpc";
import { supportGuestRouter } from "../support-guest";

type SupportProcedures = {
	guest: typeof supportGuestRouter;
};

/** Named so the declaration file references the child router instead of inlining it. */
export type SupportRouter = ReturnType<typeof router<SupportProcedures>>;

export const supportRouter: SupportRouter = router({
	guest: supportGuestRouter,
});
