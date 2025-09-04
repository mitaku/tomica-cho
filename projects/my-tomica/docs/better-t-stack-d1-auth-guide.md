# Better-T-Stack + Cloudflare D1 + Better Auth 実装ガイド

## 概要
このドキュメントは、Better-T-Stackで生成したReact Router v7とHono/Cloudflare Workersアプリケーションに、Cloudflare D1データベースとBetter Auth認証を統合する方法を解説します。

## 目次
1. [プロジェクトのセットアップ](#1-プロジェクトのセットアップ)
2. [D1データベースの設定](#2-d1データベースの設定)
3. [Better Auth認証の実装](#3-better-auth認証の実装)
4. [React Router v7との統合](#4-react-router-v7との統合)
5. [トラブルシューティング](#5-トラブルシューティング)

---

## 1. プロジェクトのセットアップ

### Better-T-Stackでプロジェクトを作成

```bash
bun create better-t-stack@latest projects/my-app \
  --frontend react-router \
  --backend hono \
  --runtime workers \
  --database sqlite \
  --orm drizzle \
  --api trpc \
  --auth better-auth \
  --db-setup d1 \
  --package-manager bun
```

### プロジェクト構造

```
my-app/
├── apps/
│   ├── web/          # React Router v7 フロントエンド
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── lib/
│   │   │   └── components/
│   │   └── package.json
│   └── server/       # Hono + Cloudflare Workers バックエンド
│       ├── src/
│       │   ├── db/
│       │   ├── lib/
│       │   └── routers/
│       └── wrangler.toml
└── packages/
    └── db/           # 共有データベース定義
```

---

## 2. D1データベースの設定

### 2.1 D1データベースの作成

```bash
cd apps/server

# ローカルD1データベースを作成
wrangler d1 create my-app

# wrangler.tomlに設定を追加
[[d1_databases]]
binding = "DB"
database_name = "my-app"
database_id = "your-database-id"
```

### 2.2 Drizzle ORMの設定

**`apps/server/src/db/index.ts`**
```typescript
import { drizzle } from "drizzle-orm/d1";

// 開発環境では環境変数からD1を取得
const d1 = process.env.DB as unknown as D1Database;
export const db = drizzle(d1);
```

### 2.3 環境変数の型定義

**`apps/server/src/types.ts`**
```typescript
export interface Bindings {
  DB: D1Database;
  NODE_ENV: string;
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_DATABASE_ID: string;
  CLOUDFLARE_D1_TOKEN: string;
  CORS_ORIGIN: string;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
}
```

### 2.4 Better Auth用のスキーマ定義

Better Authに必要なテーブルをDrizzle ORMで定義します。

**`apps/server/src/db/schema/auth.ts`**
```typescript
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// ユーザーテーブル
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// セッションテーブル
export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
});

// OAuthアカウント連携テーブル
export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp",
  }),
  scope: text("scope"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

// OAuth認証フロー用の検証テーブル
export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});
```

### 2.5 データベースマイグレーション

Better Authのテーブルは自動的に生成されます：

```bash
# Drizzle設定ファイル（drizzle.config.ts）でスキーマを指定
export default {
  schema: ["./src/db/schema/*.ts"],
  out: "./src/db/migrations",
  driver: "d1",
  dbCredentials: {
    wranglerConfigPath: "./wrangler.toml",
    dbName: "my-app",
  },
};

# マイグレーションファイルを生成
bun run db:generate

# 生成されるマイグレーションファイル
# - 0000_xxx.sql: Better Auth用テーブル（user, session, account, verification）
# - 0001_xxx.sql: アプリ固有のテーブル

# ローカルD1にマイグレーションを適用
wrangler d1 migrations apply my-app --local

# 本番環境にマイグレーションを適用
wrangler d1 migrations apply my-app --remote
```

**重要**: Better Authが必要とする4つのテーブル（`user`、`session`、`account`、`verification`）は必ず作成される必要があります。これらがないと認証フローが正常に動作しません。

---

## 3. Better Auth認証の実装

### 3.1 Better Authの設定

**`apps/server/src/lib/auth.ts`**
```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db";
import * as schema from "../db/schema/auth";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: schema,
  }),
  trustedOrigins: ["http://localhost:5173"],
  emailAndPassword: {
    enabled: false, // Google認証のみ使用
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },
});
```

### 3.2 Honoサーバーへの統合

**`apps/server/src/index.ts`**
```typescript
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./lib/auth";

const app = new Hono();

// CORS設定
app.use(
  "/*",
  cors({
    origin: "http://localhost:5173",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Better Authのルートハンドラー
app.on(["POST", "GET"], "/api/auth/**", (c) => {
  return auth.handler(c.req.raw);
});

export default app;
```

### 3.3 TRPCコンテキストの設定

**`apps/server/src/lib/context.ts`**
```typescript
import type { Context as HonoContext } from "hono";
import { auth } from "./auth";
import { db } from "../db";

export type CreateContextOptions = {
  context: HonoContext;
};

export async function createContext({ context }: CreateContextOptions) {
  const session = await auth.api.getSession({
    headers: context.req.raw.headers,
  });
  return {
    db,        // データベース接続
    session,   // ユーザーセッション
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
```

### 3.4 保護されたプロシージャの作成

**`apps/server/src/lib/trpc.ts`**
```typescript
import { initTRPC, TRPCError } from "@trpc/server";
import type { Context } from "./context";

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// 認証が必要なプロシージャ
export const protectedProcedure = t.procedure.use((opts) => {
  if (!opts.ctx.session?.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "認証が必要です",
    });
  }
  return opts.next({
    ctx: {
      ...opts.ctx,
      session: opts.ctx.session,
    },
  });
});
```

---

## 4. React Router v7との統合

### 4.1 認証クライアントの設定

**`apps/web/src/lib/auth-client.ts`**
```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_SERVER_URL,
});
```

### 4.2 ログインコンポーネント

**`apps/web/src/routes/login.tsx`**
```typescript
import { authClient } from "@/lib/auth-client";
import { useNavigate } from "react-router";
import { useEffect } from "react";

export default function Login() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (session && !isPending) {
      navigate("/dashboard");
    }
  }, [session, isPending, navigate]);

  const handleGoogleSignIn = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
    } catch (error) {
      console.error("Google sign-in error:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <button onClick={handleGoogleSignIn}>
        Googleでログイン
      </button>
    </div>
  );
}
```

### 4.3 保護されたルート

**`apps/web/src/routes/dashboard.tsx`**
```typescript
import { authClient } from "@/lib/auth-client";
import { Navigate } from "react-router";

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div>
      <h1>ダッシュボード</h1>
      <p>ようこそ、{session.user.name}さん！</p>
    </div>
  );
}
```

### 4.4 環境変数の設定

**`apps/web/.env`**
```env
VITE_SERVER_URL=http://localhost:3000
```

**`apps/server/.env`**
```env
# D1 Database
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_DATABASE_ID=your-database-id
CLOUDFLARE_D1_TOKEN=your-d1-token

# CORS
CORS_ORIGIN=http://localhost:5173

# Better Auth
BETTER_AUTH_SECRET=your-random-secret-key
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

---

## 5. トラブルシューティング

### 5.1 一般的な問題と解決策

#### 問題: TRPCエンドポイントで500エラー
**原因**: コンテキストに`db`が含まれていない  
**解決策**: `context.ts`で`db`をインポートして返す

```typescript
return {
  db,        // ← これを追加
  session,
};
```

#### 問題: 認証後のリダイレクトが間違ったURLへ
**原因**: ハードコードされたURL  
**解決策**: `window.location.origin`を使用

```typescript
callbackURL: `${window.location.origin}/dashboard`
```

#### 問題: セッションが取得できない
**原因**: Better Authのハンドラーが正しく設定されていない  
**解決策**: Honoでauth.handler()を正しく呼び出す

```typescript
app.on(["POST", "GET"], "/api/auth/**", (c) => {
  return auth.handler(c.req.raw);
});
```

#### 問題: Cloudflare Workersで環境変数が読めない
**原因**: `process.env`はWorkersで使用不可  
**解決策**: Wranglerの`.env`ファイルとBindingsを使用

### 5.2 デバッグのヒント

1. **ログを活用**
   ```typescript
   console.log("Session:", ctx.session);
   console.log("DB available:", !!ctx.db);
   ```

2. **エラーメッセージを確認**
   - ブラウザのコンソール
   - Wranglerのターミナル出力

3. **データベースの状態確認**
   ```bash
   wrangler d1 execute my-app --local --command "SELECT * FROM user"
   ```

### 5.3 本番環境へのデプロイ

1. **環境変数の設定**
   ```bash
   wrangler secret put GOOGLE_CLIENT_ID
   wrangler secret put GOOGLE_CLIENT_SECRET
   wrangler secret put BETTER_AUTH_SECRET
   ```

2. **データベースマイグレーション**
   ```bash
   wrangler d1 migrations apply my-app --remote
   ```

3. **デプロイ**
   ```bash
   # サーバー
   cd apps/server
   wrangler deploy

   # フロントエンド
   cd apps/web
   bun run build
   wrangler pages deploy dist
   ```

---

## まとめ

このガイドでは、Better-T-Stackで生成したプロジェクトに以下を実装しました：

1. ✅ Cloudflare D1データベースの設定
2. ✅ Drizzle ORMによるデータベース操作
3. ✅ Better AuthによるGoogle OAuth認証
4. ✅ React Router v7との統合
5. ✅ TRPCによる型安全なAPI

この構成により、モダンでスケーラブルなフルスタックアプリケーションを構築できます。