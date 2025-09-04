import { z } from "zod";
import { TomicaService } from "../lib/tomica-service";
import { publicProcedure, router } from "../lib/trpc";

const tomicaService = TomicaService.getInstance();

export const tomicasRouter = router({
  // すべてのトミカを取得
  getAll: publicProcedure
    .input(
      z
        .object({
          isCurrent: z.boolean().optional(),
        })
        .optional()
    )
    .query(({ input }) => {
      let tomicas = tomicaService.getAllTomicas();

      // フィルタリング
      if (input?.isCurrent !== undefined) {
        tomicas = tomicas.filter((t) => t.isCurrent === input.isCurrent);
      }

      return tomicas;
    }),

  // IDでトミカを取得
  getById: publicProcedure
    .input(
      z.object({
        id: z.number(),
      })
    )
    .query(({ input }) => {
      const tomica = tomicaService.getTomicaById(input.id);
      if (!tomica) {
        throw new Error(`Tomica with ID ${input.id} not found`);
      }
      return tomica;
    }),

  // 複数のIDでトミカを取得
  getByIds: publicProcedure
    .input(
      z.object({
        ids: z.array(z.number()),
      })
    )
    .query(({ input }) => {
      return tomicaService.getTomicasByIds(input.ids);
    }),

  // トミカ検索
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
      })
    )
    .query(({ input }) => {
      return tomicaService.searchTomicas(input.query);
    }),

  // 統計情報取得
  getStatistics: publicProcedure.query(() => {
    return tomicaService.getStatistics();
  }),

  // バージョン情報取得
  getVersion: publicProcedure.query(() => {
    return {
      version: tomicaService.getVersion(),
      lastUpdated: tomicaService.getLastUpdated(),
    };
  }),
});
