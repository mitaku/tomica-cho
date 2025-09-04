import { sql } from "drizzle-orm";
import { blob, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

// ユーザーコレクションテーブル
export const userCollections = sqliteTable("user_collections", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  // 固定20000ビット = 2500バイト（20000台まで対応）
  collectionBitmap: blob("collection_bitmap", { mode: "buffer" })
    .notNull()
    .$defaultFn(() => Buffer.alloc(2500, 0)),
  ownedCount: integer("owned_count").default(0).notNull(),
  wishListBitmap: blob("wish_list_bitmap", { mode: "buffer" }),
  isPublic: integer("is_public", { mode: "boolean" }).default(false).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$onUpdate(() => new Date()),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// コレクション統計テーブル
export const collectionStats = sqliteTable("collection_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  totalOwned: integer("total_owned").default(0).notNull(),
  lastCalculated: integer("last_calculated", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// トミカマスターデータ（KVストレージに保存するが、型定義のみ）
export interface TomicaMaster {
  version: string;
  updatedAt: string;
  tomicas: Tomica[];
}

export interface Tomica {
  id: number; // 永続的なシーケンシャルID（1～）
  number: number; // トミカ番号（No.33など）
  name: string; // 車両名
  nameKana?: string; // 読み仮名
  releaseDate: string; // 発売日
  discontinueDate?: string; // 廃番日
  isCurrent: boolean; // 現行品フラグ
  retailPrice?: number; // 定価
  janCode?: string; // JANコード
  imageUrl?: string; // 画像URL
  details?: {
    scale?: string; // スケール
    doors?: boolean; // ドア開閉
    suspension?: boolean; // サスペンション
  };
}
