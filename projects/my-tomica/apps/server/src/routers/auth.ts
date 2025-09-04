import { protectedProcedure, publicProcedure, router } from "../lib/trpc";

export const authRouter = router({
  // 現在のユーザー情報を取得
  getUser: protectedProcedure.query(async ({ ctx }) => {
    return {
      id: ctx.session.user.id,
      // 個人情報は返さない（name, email等は保存していない）
      createdAt: ctx.session.user.createdAt,
    };
  }),

  // ログアウト
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    // Better Authのログアウト処理はクライアント側で行う
    // ここでは成功を返すのみ
    return { success: true };
  }),
});
