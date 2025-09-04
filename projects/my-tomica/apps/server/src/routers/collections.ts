import { TRPCError } from "@trpc/server";
import { eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { user } from "../db/schema/auth";
import { userCollections } from "../db/schema/collections";
import { TomicaBitmap } from "../lib/bitmap";
import { protectedProcedure, publicProcedure, router } from "../lib/trpc";

export const collectionsRouter = router({
  // コレクション統計情報を取得
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const collection = await ctx.db
      .select()
      .from(userCollections)
      .where(eq(userCollections.userId, ctx.session.user.id))
      .get();

    if (!collection) {
      return {
        totalOwned: 0,
        totalUsers: 0,
        recentlyUpdated: null,
      };
    }

    // 全ユーザー数を取得
    const userCountResult = await ctx.db
      .select({ count: sql<number>`COUNT(DISTINCT ${userCollections.userId})` })
      .from(userCollections)
      .get();

    return {
      totalOwned: collection.ownedCount,
      totalUsers: userCountResult?.count ?? 0,
      recentlyUpdated: collection.updatedAt,
    };
  }),

  // 自分のコレクション取得
  getMyCollection: protectedProcedure.query(async ({ ctx }) => {
    const collection = await ctx.db
      .select()
      .from(userCollections)
      .where(eq(userCollections.userId, ctx.session.user.id))
      .get();

    if (!collection) {
      // コレクションが存在しない場合は空のデータを返す
      return {
        owned: [],
        ownedCount: 0,
        wishList: [],
        isPublic: false,
        publicUrl: null,
      };
    }

    const ownedBitmap = TomicaBitmap.fromBuffer(collection.collectionBitmap);
    const wishListBitmap = collection.wishListBitmap
      ? TomicaBitmap.fromBuffer(collection.wishListBitmap)
      : null;

    // ユーザーの公開IDを取得
    const userData = await ctx.db
      .select({ publicId: user.publicId })
      .from(user)
      .where(eq(user.id, ctx.session.user.id))
      .get();

    return {
      owned: ownedBitmap.toArray(),
      ownedCount: collection.ownedCount,
      wishList: wishListBitmap?.toArray() ?? [],
      isPublic: collection.isPublic,
      publicUrl:
        userData?.publicId && collection.isPublic
          ? `/public/${userData.publicId}`
          : null,
    };
  }),

  // トミカの保有状態をトグル
  toggleOwned: protectedProcedure
    .input(
      z.object({
        tomicaId: z.number().min(1).max(20_000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      console.log("Toggle request:", {
        userId: ctx.session.user.id,
        tomicaId: input.tomicaId,
      });

      const collection = await ctx.db
        .select()
        .from(userCollections)
        .where(eq(userCollections.userId, ctx.session.user.id))
        .get();

      let bitmap: TomicaBitmap;
      if (collection) {
        bitmap = TomicaBitmap.fromBuffer(collection.collectionBitmap);
      } else {
        bitmap = TomicaBitmap.empty();
      }

      const newState = bitmap.toggle(input.tomicaId);
      const newCount = bitmap.count();

      if (collection) {
        // 既存のコレクションを更新
        await ctx.db
          .update(userCollections)
          .set({
            collectionBitmap: bitmap.toBuffer(),
            ownedCount: newCount,
            updatedAt: new Date(),
          })
          .where(eq(userCollections.userId, ctx.session.user.id));
      } else {
        // 新規コレクションを作成
        await ctx.db.insert(userCollections).values({
          userId: ctx.session.user.id,
          collectionBitmap: bitmap.toBuffer(),
          ownedCount: newCount,
          isPublic: false,
          updatedAt: new Date(),
          createdAt: new Date(),
        });
      }

      return {
        owned: newState,
        count: newCount,
      };
    }),

  // 複数のトミカを一括更新
  bulkUpdate: protectedProcedure
    .input(
      z.object({
        add: z.array(z.number()).optional(),
        remove: z.array(z.number()).optional(),
        type: z.enum(["owned", "wishlist"]).default("owned"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const collection = await ctx.db
        .select()
        .from(userCollections)
        .where(eq(userCollections.userId, ctx.session.user.id))
        .get();

      let bitmap: TomicaBitmap;
      if (input.type === "owned") {
        bitmap = collection
          ? TomicaBitmap.fromBuffer(collection.collectionBitmap)
          : TomicaBitmap.empty();
      } else {
        bitmap = collection?.wishListBitmap
          ? TomicaBitmap.fromBuffer(collection.wishListBitmap)
          : TomicaBitmap.empty();
      }

      // 追加
      if (input.add && input.add.length > 0) {
        bitmap.setMultiple(input.add, true);
      }

      // 削除
      if (input.remove && input.remove.length > 0) {
        bitmap.setMultiple(input.remove, false);
      }

      const newCount = bitmap.count();

      if (collection) {
        const updateData =
          input.type === "owned"
            ? { collectionBitmap: bitmap.toBuffer(), ownedCount: newCount }
            : { wishListBitmap: bitmap.toBuffer() };

        await ctx.db
          .update(userCollections)
          .set({
            ...updateData,
            updatedAt: new Date(),
          })
          .where(eq(userCollections.userId, ctx.session.user.id));
      } else {
        const insertData =
          input.type === "owned"
            ? { collectionBitmap: bitmap.toBuffer(), ownedCount: newCount }
            : {
                collectionBitmap: Buffer.alloc(2500, 0),
                ownedCount: 0,
                wishListBitmap: bitmap.toBuffer(),
              };

        await ctx.db.insert(userCollections).values({
          userId: ctx.session.user.id,
          ...insertData,
          isPublic: false,
          updatedAt: new Date(),
          createdAt: new Date(),
        });
      }

      return {
        count: newCount,
        ids: bitmap.toArray(),
      };
    }),

  // 公開設定の変更
  updateVisibility: protectedProcedure
    .input(
      z.object({
        isPublic: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // ユーザーに公開IDがない場合は生成
      const userData = await ctx.db
        .select({ publicId: user.publicId })
        .from(user)
        .where(eq(user.id, ctx.session.user.id))
        .get();

      if (!userData?.publicId && input.isPublic) {
        const publicId = nanoid(10);
        await ctx.db
          .update(user)
          .set({ publicId })
          .where(eq(user.id, ctx.session.user.id));
      }

      // コレクションの公開設定を更新
      const collection = await ctx.db
        .select()
        .from(userCollections)
        .where(eq(userCollections.userId, ctx.session.user.id))
        .get();

      if (collection) {
        await ctx.db
          .update(userCollections)
          .set({ isPublic: input.isPublic, updatedAt: new Date() })
          .where(eq(userCollections.userId, ctx.session.user.id));
      } else {
        await ctx.db.insert(userCollections).values({
          userId: ctx.session.user.id,
          collectionBitmap: Buffer.alloc(2500, 0),
          ownedCount: 0,
          isPublic: input.isPublic,
          updatedAt: new Date(),
          createdAt: new Date(),
        });
      }

      return { success: true };
    }),

  // 公開コレクションを取得
  getPublicCollection: publicProcedure
    .input(
      z.object({
        publicId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      // 公開IDからユーザーを取得
      const userData = await ctx.db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.publicId, input.publicId))
        .get();

      if (!userData) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Collection not found",
        });
      }

      // コレクション情報を取得
      const collection = await ctx.db
        .select()
        .from(userCollections)
        .where(eq(userCollections.userId, userData.id))
        .get();

      if (!(collection && collection.isPublic)) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Collection not found or not public",
        });
      }

      const ownedBitmap = TomicaBitmap.fromBuffer(collection.collectionBitmap);

      return {
        owned: ownedBitmap.toArray(),
        ownedCount: collection.ownedCount,
        updatedAt: collection.updatedAt,
      };
    }),
});
