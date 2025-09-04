import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { authRouter } from "./auth";
import { collectionsRouter } from "./collections";
import { publicRouter } from "./public";
import { tomicasRouter } from "./tomicas";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  auth: authRouter,
  collections: collectionsRouter,
  tomicas: tomicasRouter,
  public: publicRouter,
});
export type AppRouter = typeof appRouter;
