import tomicaMasterData from "../data/tomica-master.json" with { type: "json" };
import type { Tomica, TomicaMaster } from "../db/schema/collections";

export class TomicaService {
  private static instance: TomicaService;
  private masterData: TomicaMaster;

  private constructor() {
    this.masterData = tomicaMasterData as TomicaMaster;
  }

  public static getInstance(): TomicaService {
    if (!TomicaService.instance) {
      TomicaService.instance = new TomicaService();
    }
    return TomicaService.instance;
  }

  /**
   * すべてのトミカデータを取得
   */
  getAllTomicas(): Tomica[] {
    return this.masterData.tomicas;
  }

  /**
   * 現行品のトミカのみ取得
   */
  getCurrentTomicas(): Tomica[] {
    return this.masterData.tomicas.filter((t) => t.isCurrent);
  }

  /**
   * IDでトミカを取得
   */
  getTomicaById(id: number): Tomica | undefined {
    return this.masterData.tomicas.find((t) => t.id === id);
  }

  /**
   * 複数のIDでトミカを取得
   */
  getTomicasByIds(ids: number[]): Tomica[] {
    const idSet = new Set(ids);
    return this.masterData.tomicas.filter((t) => idSet.has(t.id));
  }

  /**
   * 検索（名前、読み仮名）
   */
  searchTomicas(query: string): Tomica[] {
    const lowerQuery = query.toLowerCase();
    return this.masterData.tomicas.filter(
      (t) =>
        t.name.toLowerCase().includes(lowerQuery) ||
        t.nameKana?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * トミカデータのバージョンを取得
   */
  getVersion(): string {
    return this.masterData.version;
  }

  /**
   * 最終更新日を取得
   */
  getLastUpdated(): string {
    return this.masterData.updatedAt;
  }

  /**
   * 統計情報を取得
   */
  getStatistics() {
    const stats = {
      total: this.masterData.tomicas.length,
      current: 0,
      discontinued: 0,
    };

    for (const tomica of this.masterData.tomicas) {
      if (tomica.isCurrent) {
        stats.current++;
      } else {
        stats.discontinued++;
      }
    }

    return stats;
  }
}
