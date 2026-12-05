import { protectedProcedure, publicProcedure } from "../../trpc";
export const healthCheck = publicProcedure.query(() => {
    return "OK";
});
export const privateData = protectedProcedure.query(({ ctx }) => {
    return {
        message: "This is private",
        user: ctx.session?.user,
    };
});
