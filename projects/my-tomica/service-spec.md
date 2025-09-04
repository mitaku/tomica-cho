# トミカコレクション管理サービス 設計書

## 1. サービス概要

### 1.1 背景と課題

- トミカの番号（No.33 等）は固定数で、内容が定期的に更新される
- 同じ番号でも時期により異なる車両になるため、番号での管理が困難
- ユーザーが自身のコレクションを効率的に管理できるサービスが必要

### 1.2 システム要件

#### ユーザー機能

- トミカ保有状態の管理（認証必要）
- コレクションページの公開（認証不要）
- 保有率・統計情報の表示

#### 管理機能

- トミカマスターデータの管理
- AI による自動管理（将来実装）

#### 非機能要件

- 無料枠での運用（Cloudflare）
- データサイズの最小化
- 高速なレスポンス

## 2. 技術スタック

### フロントエンド

- **React Router v7**: SPA/SSR ハイブリッドルーティング
- **TypeScript**: 型安全性の確保
- **Tailwind CSS v4**: ユーティリティファースト CSS
- **Shadcn/ui**: UI コンポーネントライブラリ

### バックエンド

- **Cloudflare Workers**: エッジコンピューティング
- **Hono**: 軽量 Web フレームワーク
- **Cloudflare D1**: SQLite ベースのデータベース
- **Drizzle ORM**: TypeScript 対応 ORM

### 認証

- **BetterAuth**: 認証ライブラリ

## 3. アーキテクチャ設計

### 3.1 システム構成図

```
┌─────────────────────────────────────────────────┐
│                  ユーザー                        │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│          Cloudflare Workers                      │
│  ┌──────────────────────────────────────────┐   │
│  │         React Router v7 (SSR)            │   │
│  │  ┌────────────┐  ┌──────────────────┐  │   │
│  │  │ Public Page│  │ Private Dashboard│  │   │
│  │  └────────────┘  └──────────────────┘  │   │
│  └──────────────────────────────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │           Hono API Server                │   │
│  │  ┌──────────┐  ┌────────────────────┐  │   │
│  │  │   Auth   │  │   API Endpoints    │  │   │
│  │  └──────────┘  └────────────────────┘  │   │
│  └──────────────────────────────────────────┘   │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│              Cloudflare D1                       │
│  ┌──────────────┐  ┌─────────────────────┐     │
│  │    users     │  │  user_collections   │     │
│  └──────────────┘  └─────────────────────┘     │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│         Static Data (KV/R2)                      │
│  ┌─────────────────────────────────────────┐   │
│  │     tomica_master.json                  │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### 3.2 データフロー

1. **認証フロー**

   - BetterAuth による OAuth/メール認証
   - JWT トークンを Workers KV にキャッシュ

2. **データ取得フロー**

   - トミカマスター: KV から取得（長期キャッシュ）
   - ユーザーコレクション: D1 から取得

3. **更新フロー**
   - ビットマップ操作による高速更新
   - トランザクション処理で整合性保証

## 4. データベース設計

### 4.1 データ保存戦略

#### トミカマスターデータ（静的データ）

- **保存先**: Cloudflare KV または R2
- **形式**: JSON
- **理由**: 更新頻度が低く、読み取り専用が主

#### ユーザーデータ（動的データ）

- **保存先**: Cloudflare D1
- **形式**: ビットマップ（BLOB）
- **理由**: 頻繁な更新、トランザクション必要

### 4.2 D1 スキーマ設計

```sql
-- ユーザーテーブル
CREATE TABLE users (
    id TEXT PRIMARY KEY,                    -- BetterAuthのユーザーID
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    public_id TEXT UNIQUE,                  -- 公開ページ用ID
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_public_id ON users(public_id);

-- ユーザーコレクションテーブル
CREATE TABLE user_collections (
    user_id TEXT PRIMARY KEY,
    collection_bitmap BLOB NOT NULL,        -- 固定4000ビット = 500バイト
    owned_count INTEGER DEFAULT 0,          -- 保有数（キャッシュ）
    wish_list_bitmap BLOB,                  -- 欲しいものリスト（オプション）
    is_public BOOLEAN DEFAULT FALSE,        -- 公開設定
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 統計情報テーブル（オプション）
CREATE TABLE collection_stats (
    user_id TEXT PRIMARY KEY,
    total_owned INTEGER DEFAULT 0,
    series_stats TEXT,                      -- JSON形式のシリーズ別統計
    last_calculated TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 4.3 トミカマスターデータ構造

```typescript
// tomica_master.json
interface TomicaMaster {
  version: string; // データバージョン
  updated_at: string; // 最終更新日時
  tomicas: Tomica[];
}

interface Tomica {
  id: number; // 永続的なシーケンシャルID（1〜）
  number: number; // トミカ番号（No.33など）
  name: string; // 車両名
  name_kana?: string; // 読み仮名
  series: "regular" | "limited" | "special"; // シリーズ
  category?: string; // カテゴリ（緊急車両、建設車両等）
  manufacturer?: string; // メーカー名
  release_date: string; // 発売日
  discontinue_date?: string; // 廃番日
  is_current: boolean; // 現行品フラグ
  retail_price?: number; // 定価
  jan_code?: string; // JANコード
  image_url?: string; // 画像URL
  details?: {
    // 詳細情報
    scale?: string; // スケール
    doors?: boolean; // ドア開閉
    suspension?: boolean; // サスペンション
  };
}
```

## 5. API 設計

### 5.1 エンドポイント一覧

#### 認証関連

```typescript
// BetterAuthのデフォルトエンドポイントを使用
POST / api / auth / signin;
POST / api / auth / signup;
POST / api / auth / signout;
GET / api / auth / session;
```

#### コレクション管理

```typescript
// コレクション取得
GET    /api/collections/me
Response: {
  owned: number[],           // 保有トミカIDリスト
  owned_count: number,
  wish_list?: number[],
  is_public: boolean,
  public_url?: string
}

// コレクション更新
POST   /api/collections/toggle
Body: {
  tomica_id: number,
  type: 'owned' | 'wish_list'
}

// 一括更新
POST   /api/collections/bulk
Body: {
  add: number[],
  remove: number[],
  type: 'owned' | 'wish_list'
}

// 公開設定
PATCH  /api/collections/visibility
Body: {
  is_public: boolean
}
```

#### 公開ページ

```typescript
// 公開コレクション取得（認証不要）
GET    /api/public/:public_id
Response: {
  owned: number[],
  owned_count: number,
  wish_list: number[],
  stats: {
    by_series: Record<string, number>
  }
}
```

#### マスターデータ

```typescript
// トミカ一覧取得
GET    /api/tomicas
Query: {
  is_current?: boolean,
  series?: string,
  category?: string
}

// トミカ検索
GET    /api/tomicas/search
Query: {
  q: string
}
```

### 5.2 ビットマップ操作実装

```typescript
// utils/bitmap.ts
export class TomicaBitmap {
  private static readonly MAX_TOMICA = 20000;
  private static readonly BITMAP_SIZE = Math.ceil(TomicaBitmap.MAX_TOMICA / 8);
  private bitmap: Uint8Array;

  constructor(data?: Uint8Array) {
    this.bitmap =
      data && data.length === TomicaBitmap.BITMAP_SIZE
        ? new Uint8Array(data)
        : new Uint8Array(TomicaBitmap.BITMAP_SIZE);
  }

  set(tomicaId: number, value: boolean): void {
    if (tomicaId < 1 || tomicaId > TomicaBitmap.MAX_TOMICA) {
      throw new Error(`Invalid tomica ID: ${tomicaId}`);
    }

    const index = tomicaId - 1;
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;

    if (value) {
      this.bitmap[byteIndex] |= 1 << bitIndex;
    } else {
      this.bitmap[byteIndex] &= ~(1 << bitIndex);
    }
  }

  get(tomicaId: number): boolean {
    if (tomicaId < 1 || tomicaId > TomicaBitmap.MAX_TOMICA) {
      return false;
    }

    const index = tomicaId - 1;
    const byteIndex = Math.floor(index / 8);
    const bitIndex = index % 8;

    return (this.bitmap[byteIndex] & (1 << bitIndex)) !== 0;
  }

  toggle(tomicaId: number): boolean {
    const current = this.get(tomicaId);
    this.set(tomicaId, !current);
    return !current;
  }

  count(): number {
    let count = 0;
    for (const byte of this.bitmap) {
      let b = byte;
      while (b) {
        b &= b - 1;
        count++;
      }
    }
    return count;
  }

  toArray(): number[] {
    const result: number[] = [];
    for (let i = 1; i <= TomicaBitmap.MAX_TOMICA; i++) {
      if (this.get(i)) {
        result.push(i);
      }
    }
    return result;
  }

  toBuffer(): ArrayBuffer {
    return this.bitmap.buffer;
  }

  static fromBuffer(buffer: ArrayBuffer): TomicaBitmap {
    return new TomicaBitmap(new Uint8Array(buffer));
  }
}
```

## 6. 実装詳細

### 6.1 Drizzle スキーマ定義

```typescript
// db/schema.ts
import { sqliteTable, text, integer, blob } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  publicId: text("public_id").unique(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const userCollections = sqliteTable("user_collections", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id),
  collectionBitmap: blob("collection_bitmap", { mode: "buffer" }).notNull(),
  ownedCount: integer("owned_count").default(0),
  wishListBitmap: blob("wish_list_bitmap", { mode: "buffer" }),
  isPublic: integer("is_public", { mode: "boolean" }).default(false),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});
```

### 6.2 Hono API 実装例

```typescript
// server/api.ts
import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import { TomicaBitmap } from "../utils/bitmap";
import { users, userCollections } from "../db/schema";

const app = new Hono<{ Bindings: Env }>();

// コレクション取得
app.get("/api/collections/me", async (c) => {
  const userId = c.get("userId"); // BetterAuthミドルウェアから
  const db = drizzle(c.env.DB);

  const collection = await db.select().from(userCollections).where(eq(userCollections.userId, userId)).get();

  if (!collection) {
    return c.json({ owned: [], owned_count: 0 });
  }

  const bitmap = TomicaBitmap.fromBuffer(collection.collectionBitmap);

  return c.json({
    owned: bitmap.toArray(),
    owned_count: collection.ownedCount,
    is_public: collection.isPublic,
  });
});

// トグル操作
app.post("/api/collections/toggle", async (c) => {
  const userId = c.get("userId");
  const { tomica_id } = await c.req.json();
  const db = drizzle(c.env.DB);

  // トランザクション処理
  const result = await db.transaction(async (tx) => {
    let collection = await tx.select().from(userCollections).where(eq(userCollections.userId, userId)).get();

    const bitmap = collection ? TomicaBitmap.fromBuffer(collection.collectionBitmap) : new TomicaBitmap();

    const newState = bitmap.toggle(tomica_id);
    const newCount = bitmap.count();

    if (collection) {
      await tx
        .update(userCollections)
        .set({
          collectionBitmap: bitmap.toBuffer(),
          ownedCount: newCount,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(userCollections.userId, userId));
    } else {
      await tx.insert(userCollections).values({
        userId,
        collectionBitmap: bitmap.toBuffer(),
        ownedCount: newCount,
      });
    }

    return { owned: newState, count: newCount };
  });

  return c.json(result);
});

export default app;
```

### 6.3 React Router v7 実装例

```typescript
// app/routes/collection.tsx
import { useLoaderData, Form } from "@remix-run/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export async function loader({ request }) {
  const session = await getSession(request);
  if (!session) {
    return redirect("/login");
  }

  const [collection, tomicas] = await Promise.all([
    fetch("/api/collections/me"),
    fetch("/api/tomicas?is_current=true"),
  ]);

  return json({
    collection: await collection.json(),
    tomicas: await tomicas.json(),
  });
}

export default function CollectionPage() {
  const { collection, tomicas } = useLoaderData();
  const ownedSet = new Set(collection.owned);

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">マイコレクション</h1>
        <p className="text-muted-foreground">
          {collection.owned_count} / {tomicas.length} 台所有
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tomicas.map((tomica) => (
          <Card
            key={tomica.id}
            className={cn("p-4 cursor-pointer transition-all", ownedSet.has(tomica.id) && "ring-2 ring-primary")}
          >
            <div className="text-sm font-medium">No.{tomica.number}</div>
            <div className="text-xs">{tomica.name}</div>
            <Form method="post">
              <input type="hidden" name="tomica_id" value={tomica.id} />
              <Button
                type="submit"
                variant={ownedSet.has(tomica.id) ? "default" : "outline"}
                size="sm"
                className="w-full mt-2"
              >
                {ownedSet.has(tomica.id) ? "所有中" : "未所有"}
              </Button>
            </Form>
          </Card>
        ))}
      </div>
    </div>
  );
}

export async function action({ request }) {
  const formData = await request.formData();
  const tomicaId = formData.get("tomica_id");

  await fetch("/api/collections/toggle", {
    method: "POST",
    body: JSON.stringify({ tomica_id: Number(tomicaId) }),
  });

  return json({ success: true });
}
```

## 7. デプロイメント

### 7.1 環境構成

```toml
# wrangler.toml
name = "tomica-collection"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[site]
bucket = "./dist"

[[d1_databases]]
binding = "DB"
database_name = "tomica-collection"
database_id = "xxx-xxx-xxx"

[[kv_namespaces]]
binding = "KV"
id = "xxx-xxx-xxx"
preview_id = "xxx-xxx-xxx"

[vars]
BETTER_AUTH_SECRET = "xxx"
```

### 7.2 デプロイ手順

```bash
# 1. 依存関係のインストール
npm install

# 2. データベースのマイグレーション
npx drizzle-kit push:sqlite

# 3. トミカマスターデータの初期化
npm run seed:tomica-master

# 4. ビルド
npm run build

# 5. デプロイ
npx wrangler deploy
```

## 8. パフォーマンス最適化

### 8.1 キャッシュ戦略

- **トミカマスターデータ**: KV に永続キャッシュ（24 時間）
- **公開ページ**: CDN エッジキャッシュ（1 時間）
- **認証トークン**: KV に一時キャッシュ（15 分）

### 8.2 データサイズ

- **ビットマップ**: 2,500 バイト/ユーザー
- **10,000 ユーザー想定**: 25MB（D1 無料枠 5GB の 0.5%）
- **トミカマスター**: 約 500KB（JSON）

### 8.3 レスポンス時間目標

- **API 応答**: < 100ms
- **ページ読み込み**: < 1 秒
- **ビットマップ操作**: < 10ms

## 9. セキュリティ

### 9.1 認証・認可

- BetterAuth によるセッション管理
- JWT トークンの検証
- CSRF 対策

### 9.2 データ保護

- 個人情報の最小限収集
- 公開 URL はランダム ID 使用
- HTTPS による通信暗号化

## 10. 将来の拡張計画

### Phase 1（MVP）

- 基本的なコレクション管理
- 公開ページ機能

### Phase 2

- 欲しいものリスト
- コレクション統計・グラフ
- インポート/エクスポート機能

### Phase 3

- AI によるトミカマスター自動更新
- 画像認識による登録
- トレード機能
- プッシュ通知（新商品通知）

## 11. 運用・保守

### 11.1 監視項目

- Workers 実行時間
- D1 クエリ性能
- エラー率
- ストレージ使用量

### 11.2 バックアップ

- D1 自動バックアップ（日次）
- トミカマスターデータの Git 管理
- ユーザーデータのエクスポート機能

### 11.3 サポート

- ユーザーガイド作成
- FAQ 整備
- 問い合わせフォーム設置

## 12. AI ワークフロー・エージェント機能
