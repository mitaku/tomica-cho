import { eq } from "drizzle-orm";
import { z } from "zod";
import { user } from "../db/schema/auth";
import { userCollections } from "../db/schema/collections";
import { TomicaBitmap } from "../lib/bitmap";
import { TomicaService } from "../lib/tomica-service";
import { publicProcedure, router } from "../lib/trpc";

const tomicaService = TomicaService.getInstance();

export const publicRouter = router({
  // 公開コレクションを取得（認証不要）
  getPublicCollection: publicProcedure
    .input(
      z.object({
        publicId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      // ユーザーを公開IDで検索
      const userData = await ctx.db
        .select({
          id: user.id,
          name: user.name,
          displayName: user.displayName,
        })
        .from(user)
        .where(eq(user.publicId, input.publicId))
        .get();

      if (!userData) {
        throw new Error("Collection not found");
      }

      // コレクションデータを取得
      const collection = await ctx.db
        .select()
        .from(userCollections)
        .where(eq(userCollections.userId, userData.id))
        .get();

      if (!(collection && collection.isPublic)) {
        throw new Error("Collection is not public");
      }

      const ownedBitmap = TomicaBitmap.fromBuffer(collection.collectionBitmap);
      const wishListBitmap = collection.wishListBitmap
        ? TomicaBitmap.fromBuffer(collection.wishListBitmap)
        : null;

      const ownedIds = ownedBitmap.toArray();
      const wishListIds = wishListBitmap?.toArray() ?? [];

      // 全トミカ数を取得（保有率計算用）
      const allTomicas = tomicaService.getCurrentTomicas();
      const totalCurrent = allTomicas.length;
      const ownershipRate =
        totalCurrent > 0
          ? Math.round((ownedIds.length / totalCurrent) * 100)
          : 0;

      return {
        user: {
          name: userData.displayName || userData.name,
        },
        collection: {
          owned: ownedIds,
          ownedCount: collection.ownedCount,
          wishList: wishListIds,
          ownershipRate,
          totalCurrent,
        },
        lastUpdated: collection.updatedAt,
      };
    }),

  // 公開コレクションの簡易情報を取得（OGP用）
  getPublicCollectionSummary: publicProcedure
    .input(
      z.object({
        publicId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const userData = await ctx.db
        .select({
          id: user.id,
          name: user.name,
          displayName: user.displayName,
        })
        .from(user)
        .where(eq(user.publicId, input.publicId))
        .get();

      if (!userData) {
        throw new Error("Collection not found");
      }

      const collection = await ctx.db
        .select({
          ownedCount: userCollections.ownedCount,
          isPublic: userCollections.isPublic,
        })
        .from(userCollections)
        .where(eq(userCollections.userId, userData.id))
        .get();

      if (!(collection && collection.isPublic)) {
        throw new Error("Collection is not public");
      }

      const totalCurrent = tomicaService.getCurrentTomicas().length;
      const ownershipRate =
        totalCurrent > 0
          ? Math.round((collection.ownedCount / totalCurrent) * 100)
          : 0;

      return {
        userName: userData.displayName || userData.name,
        ownedCount: collection.ownedCount,
        totalCurrent,
        ownershipRate,
      };
    }),
});
