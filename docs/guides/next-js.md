---
title: Next.js 開発ガイド
description: Next.js AppRouterを使用した開発のためのガイドライン
---

# Next.js 開発ガイドライン (Next.js AppRouter)

## 基本方針

- 最新のNext.jsの機能を活用し、パフォーマンスと開発効率を最大化する
- [Next.jsの考え方](https://zenn.dev/akfm/books/nextjs-basic-principle) **必読**
- App Routerを用いる

## データフェッチ

### 1. Server Componentsでデータを取得する

- できる限りデータフェッチはServer Componentsで行い、Clientへの転送データを最小限に抑える
- React QueryやSWRなどのクライアントサイドデータフェッチライブラリの使用は、ユーザーインタラクションが必要な場合のみに限定する
- [データフェッチ on Server Components](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_server_components)

### 2. データフェッチはコンポーネントに近い位置で行う

- データフェッチはそのデータを使用するコンポーネントと同じファイル内で行う（コロケーション）
- これによりコードの関連性が明確になり、メンテナンス性が向上する
- [データフェッチ コロケーション](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_colocation)

### 3. Request Memoizationを活用する

- `fetch`関数は同一リクエストを自動的にメモ化するため、複数のコンポーネントで同じURLへのリクエストがある場合も最適化される
- カスタムフェッチ関数を作成する場合も、キャッシュの仕組みを考慮する
- [Request Memoization](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_request_memoization)

### 4. 並行データフェッチを活用する

- 複数のデータをフェッチする場合は、Promise.allを使用して並行してフェッチし、パフォーマンスを向上させる
- [並行データフェッチ](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_concurrent_fetch)

### 5. N+1問題を防止する

- 複数のリソースを取得する際は、N+1問題を意識する
- 可能であればDataLoaderパターンを実装して効率的なデータ取得を行う
- [N+1とDataLoader](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_data_loader)

### 6. 細粒度のAPIエンドポイントを設計する

- 必要なデータのみを効率的に取得できるようにAPIを設計する
- フロントエンドの表示要件に合わせた最適なエンドポイントを設計する
- [細粒度のREST API設計](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_fine_grained_api_design)

### 7. ユーザー操作に応じたデータフェッチ戦略を使い分ける

- ユーザーインタラクションが必要な場合は、Client Componentsでデータフェッチを行う
- フォームの送信やユーザー操作後の更新には適切なフェッチ方法を選択する
- [ユーザー操作とデータフェッチ](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_1_interactive_fetch)

## コンポーネント設計

### 8. Client Componentsは適切な場面でのみ使用する

- ユーザーインタラクション、ブラウザAPIの使用、状態管理が必要な場合にのみClient Componentsを使用する
- 不必要にClient Componentsを作成しない
- [Client Componentsのユースケース](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_2_client_components_usecase)

### 9. Compositionパターンを活用する

- 複雑なUI構築には、小さなコンポーネントを組み合わせる方法を採用する
- props.childrenなどを活用して柔軟なコンポーネント構成を実現する
- [Compositionパターン](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_2_composition_pattern)

### 10. Container/Presentationalパターンを採用する

- ロジックとUIを分離し、テストとメンテナンスを容易にする
- データ取得・状態管理をContainerコンポーネント、UIの描画をPresentationalコンポーネントで行う
- [Container/Presentationalパターン](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_2_container_presentational_pattern)

### 11. Container 1stな設計とディレクトリ構成を意識する

- ディレクトリ構造はContainer 1stの考え方に基づいて整理する
- 機能ごとにディレクトリを分け、関連するコンポーネントをまとめる
- [Container 1stな設計とディレクトリ構成](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_2_container_1st_design)

## キャッシュ

### 12. Static RenderingとFull Route Cacheを理解して活用する

- 変更頻度の低いページには Static Rendering を利用する
- ビルド時に生成されるキャッシュの挙動を理解する
- [Static RenderingとFull Route Cache](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_3_static_rendering_full_route_cache)

### 13. Dynamic RenderingとData Cacheを適切に設定する

- ユーザー固有のコンテンツにはDynamic Renderingを使用する
- データキャッシュのrevalidate戦略を適切に設定する
- [Dynamic RenderingとData Cache](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_3_dynamic_rendering_data_cache)

### 14. Router Cacheの挙動を理解する

- クライアント側ナビゲーションにおけるRouter Cacheの仕組みを理解する
- 適切なタイミングでキャッシュをクリアする方法を把握する
- [Router Cache](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_3_router_cache)

### 15. Server Actionsでデータ更新を行う

- フォーム送信やデータ更新にはServer Actionsを活用する
- 更新後のキャッシュ再検証方法を理解する
- Server Actionsの呼び出しは常にトランジション内で行う
- `useActionState`を使用する場合は、必ず`useTransition`と組み合わせる
- [データ操作とServer Actions](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_3_data_mutation)

```tsx
// 良い例: Server Actionsをトランジション内で呼び出す
"use client";

import { useState, useTransition, useActionState } from "react";
import { submitAction, type ActionState } from "./actions";

export default function MyForm() {
  // トランジション状態の管理
  const [isPending, startTransition] = useTransition();
  // Server Actionの状態管理
  const [state, formAction] = useActionState(submitAction, { success: false });

  // フォーム送信処理
  const handleSubmit = (event) => {
    event.preventDefault();
    // startTransitionでアクション呼び出しをラップ
    startTransition(() => {
      formAction(new FormData(event.target));
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* フォームの内容 */}
      <button type="submit" disabled={isPending}>
        {isPending ? "送信中..." : "送信"}
      </button>
    </form>
  );
}
```

### 16. Dynamic IOの特性を把握する

- 実験的機能であるDynamic IOの特性と使用場面を理解する
- 適用する際のトレードオフを考慮する
- [Dynamic IO](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_3_dynamicio)

## レンダリング

### 17. Server Componentsの純粋性を保つ

- Server Componentsでは副作用を避け、純粋な関数として実装する
- 外部APIなど非同期処理の結果が変わる可能性がある場合は適切にキャッシュを設定する
- [Server Componentsの純粋性](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_4_pure_server_components)

### 18. SuspenseとStreamingを活用する

- 重いデータフェッチやレンダリングにはSuspenseを使用する
- ローディング状態を適切に表示して、UXを向上させる
- [SuspenseとStreaming](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_4_suspense_and_streaming)

### 19. Partial Pre Renderingを理解する

- 実験的機能であるPartial Pre Renderingの概念を理解する
- 適用可能なケースを把握する
- [Partial Pre Rendering(PPR)](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_4_partial_pre_rendering)

## その他のプラクティス

### 20. リクエスト参照とレスポンス操作を適切に行う

- Cookieやヘッダーの扱い方を理解する
- レスポンスの操作方法を把握する
- [リクエストの参照とレスポンスの操作](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_5_request_ref)

### 21. 認証と認可の実装方法を理解する

- Next.jsでの認証フローを理解する
- 適切な認可処理を実装する
- [認証と認可](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_5_auth)

### 22. エラーハンドリングを適切に行う

- エラーページの設定方法を理解する
- try/catchを使用して適切にエラーをキャッチし処理する
- [エラーハンドリング](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_5_error_handling)

## API Routes with Hono

### 44. HonoをAPI Routesで使用する

- Next.jsのバックエンド機能（API Routes）では、Honoフレームワークを標準で使用する
- 軽量で高速、エッジ環境に最適化されたAPIを構築できる
- 型安全なRPC機能により、フロントエンドとバックエンドの連携を強化する

### 45. Honoのセットアップ

```bash
# Honoのインストール
npm install hono
```

App Routerでの基本的な設定:

```tsx
// app/api/[[...route]]/route.ts
import { Hono } from "hono";
import { handle } from "hono/vercel";

// エッジランタイムを使用（推奨）
export const runtime = "edge";

const app = new Hono().basePath("/api");

// ルートの定義
app.get("/hello", (c) => {
  return c.json({ message: "Hello from Hono!" });
});

app.post("/users", async (c) => {
  const body = await c.req.json();
  // ビジネスロジック
  return c.json({ id: "123", ...body }, 201);
});

// Next.jsのハンドラーとしてエクスポート
export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const PATCH = handle(app);
```

### 46. 認証ミドルウェアの実装

既存のJWT認証パターンと統合:

```tsx
// app/api/[[...route]]/route.ts
import { Hono } from "hono";
import { handle } from "hono/vercel";
import { getCookie } from "hono/cookie";
import { jwt } from "hono/jwt";

const app = new Hono().basePath("/api");

// JWT認証ミドルウェア
const authMiddleware = jwt({
  secret: process.env.JWT_SECRET!,
  cookie: "access-token", // クッキーからトークンを取得
});

// 保護されたルート
app.use("/protected/*", authMiddleware);

app.get("/protected/profile", (c) => {
  const payload = c.get("jwtPayload");
  return c.json({ userId: payload.sub });
});

// 公開ルート
app.get("/public/health", (c) => {
  return c.json({ status: "ok" });
});

export const GET = handle(app);
export const POST = handle(app);
```

### 47. Hono RPCによる型安全なAPI

フロントエンドとバックエンドで型を共有:

```tsx
// app/api/[[...route]]/route.ts
import { Hono } from "hono";
import { handle } from "hono/vercel";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";

const app = new Hono().basePath("/api");

// 入力バリデーションスキーマ
const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

// 型安全なルート定義
const routes = app
  .post("/users", zValidator("json", createUserSchema), async (c) => {
    const data = c.req.valid("json");
    // dataは型安全（createUserSchemaの型）

    const user = await createUser(data);
    return c.json(user, 201);
  })
  .get("/users/:id", async (c) => {
    const id = c.req.param("id");
    const user = await getUser(id);
    return c.json(user);
  });

// 型のエクスポート（RPC用）
export type AppType = typeof routes;

export const GET = handle(app);
export const POST = handle(app);
```

クライアント側での使用:

```tsx
// lib/api/hono-client.ts
import { hc } from "hono/client";
import type { AppType } from "@/app/api/[[...route]]/route";

// 型安全なクライアント
export const api = hc<AppType>("/api");

// 使用例
const user = await api.users.$post({
  json: { name: "John", email: "john@example.com" },
});
```

### 48. エラーハンドリングとロギング

統一的なエラーレスポンス:

```tsx
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

// グローバルエラーハンドラー
app.onError((err, c) => {
  console.error(`${c.req.method} ${c.req.url}`, err);

  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  return c.json({ error: "Internal Server Error" }, 500);
});

// カスタムエラーのスロー
app.post("/api/items", async (c) => {
  const body = await c.req.json();

  if (!body.name) {
    throw new HTTPException(400, {
      message: "Name is required",
    });
  }

  // 処理...
});
```

### 49. ミドルウェアの活用

```tsx
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { compress } from "hono/compress";
import { timeout } from "hono/timeout";

const app = new Hono();

// ミドルウェアの適用
app.use("*", logger());
app.use("*", cors());
app.use("*", compress());
app.use("*", timeout(30000)); // 30秒タイムアウト

// カスタムミドルウェア
app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  c.header("X-Response-Time", `${ms}ms`);
});
```

### 50. データベース連携パターン

```tsx
// app/api/[[...route]]/route.ts
import { Hono } from "hono";
import { PrismaClient } from "@prisma/client";

// Prismaクライアントのシングルトンパターン
const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

const app = new Hono().basePath("/api");

// データベース操作
app.get("/users", async (c) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
  return c.json(users);
});

app.post("/users", async (c) => {
  const data = await c.req.json();
  const user = await prisma.user.create({ data });
  return c.json(user, 201);
});
```

## API連携

### 23. 型安全なAPIクライアントを使用する

- `@inhouse/proto`で生成された型定義を使用して、型安全なAPIリクエスト・レスポンスを実現する
- `@connectrpc/connect-web`を使用してサーバーとの通信を行う
- `lib/api`ディレクトリに集約されたAPIクライアントを使用する

```tsx
// 良い例: 型安全なAPIクライアントの使用
import { createAccount } from "@/lib/api";
import { CreateAccountRequest } from "@inhouse/proto/gen/feature/authentication/authentication_pb";

// Server Componentでの使用例
export default async function SignupPage() {
  const handleSignup = async (formData: FormData) => {
    "use server";

    const request: CreateAccountRequest = {
      directSignup: {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      },
      displayName: formData.get("displayName") as string,
    };

    try {
      const response = await createAccount(request);
      // 成功時の処理
    } catch (error) {
      // エラー時の処理
    }
  };

  // 以下UIの実装
}
```

### 24. 共通エラーハンドリングを実装する

- APIエラーの共通ハンドリング機能を用意し、一貫したエラー処理を実現する
- エラーの種類に応じた適切なユーザーフィードバックを提供する
- Server ComponentsとClient Componentsで異なるエラーハンドリング戦略を使い分ける

```tsx
// lib/api/client.tsでの共通エラーハンドリング
export function convertApiError(error: unknown): Error {
  if (error instanceof ConnectError) {
    switch (error.code) {
      case Code.Unauthenticated:
        return new Error("認証に失敗しました。再度ログインしてください。");
      case Code.PermissionDenied:
        return new Error("この操作を行う権限がありません。");
      // 他のエラーケースも適切に処理
      default:
        return new Error(`APIエラー: ${error.message}`);
    }
  }
  return error instanceof Error ? error : new Error(String(error));
}
```

### 25. モックAPIを活用したフロントエンド開発

- バックエンドAPIの開発状況に依存せず、モックAPIを使ってフロントエンド開発を進める
- 環境変数で実際のAPIとモックAPIを切り替え可能にする
- モックデータは実際のAPIレスポンスの型定義に準拠する

```tsx
// lib/api/mock.ts
export const mockAuthClient = {
  async createAccount(request: CreateAccountRequest): Promise<CreateAccountResponse> {
    console.log("[MOCK] CreateAccount called with:", request);

    // 型定義に沿ったモックレスポンスを返す
    return {
      serverId: "mock-server-id",
      idToken: "mock-id-token",
      // 他の必要なフィールド
    } as CreateAccountResponse;
  },
  // 他のAPIメソッドも同様に実装
};

// 環境変数による切り替え
export const SHOULD_USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
```

## コーディング規約

### 26. boolean型のプロパティは任意にする

- propsにboolean型のプロパティがある場合は、そのプロパティをoptionalにする
- デフォルト値を適切に設定する

```tsx
// 良い例
type ButtonProps = {
  primary?: boolean; // optionalにする
};

const Button = ({ primary = false }: ButtonProps) => {
  // ...
};
```

### 27. 外部リンクには適切な属性を設定する

- aタグのリンク先が別ドメインの場合、セキュリティ対策として以下の属性を追加する
  - `rel="noopener noreferrer"`
- リンク先でのユーザー体験とセキュリティを確保する

```tsx
// 良い例
const ExternalLink = ({ href, children }) => {
  const isExternal = href.startsWith("http") && !href.includes("自社ドメイン");

  return (
    <a href={href} rel={isExternal ? "noopener noreferrer" : undefined} target={isExternal ? "_blank" : undefined}>
      {children}
    </a>
  );
};
```

### 28. パフォーマンス最適化を心がける

- React.memoやuseMemoを使用して、不要な再レンダリングを防止する
- チェック処理など計算コストの高い処理は可能な限りメモ化する

```tsx
// 計算コストの高い処理はuseMemoでメモ化する
const MemoizedComponent = () => {
  // 複雑なチェック処理をメモ化
  const validationResult = useMemo(() => {
    return someComplexValidation(data);
  }, [data]);

  return <div>{validationResult ? "Valid" : "Invalid"}</div>;
};
```

## 開発ガイドライン

### 29. コードレビューは日本語で行う

- PullRequestやコメントは日本語で誤解が少ないように記述する
- 要点を明確にし、改善点を具体的に示す

### 30. デバッグツールを活用する

- React Developer ToolsのComponentsタブとProfilerタブを使用して、コンポーネントの挙動を確認する
- Next.jsのデバッグログを活用する

### 31. 定期的に学習と情報のアップデートを行う

- Next.jsは頻繁に更新されるため、公式ドキュメントや技術ブログを定期的にチェックする
- 新機能の実験と検証を積極的に行う

## 認証と認可の応用実装

### 32. JWTとリフレッシュトークンによる認証フローを実装する

- JWTアクセストークンとリフレッシュトークンの両方をHTTP-Onlyクッキーに保存する
- アクセストークンには短い有効期限（15分〜1時間程度）を設定する
- リフレッシュトークンには長めの有効期限（1週間〜1ヶ月）を設定する
- [認証と認可](https://zenn.dev/akfm/books/nextjs-basic-principle/viewer/part_5_auth)

```tsx
// サーバーサイドでのトークン設定例（Server Action内）
"use server";

import { cookies } from "next/headers";

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // APIサーバーへの認証リクエスト
  const response = await fetch("https://api.example.com/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (response.ok) {
    const { accessToken, refreshToken } = await response.json();

    // アクセストークンを設定（短い有効期限）
    cookies().set({
      name: "access-token",
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60, // 1時間
    });

    // リフレッシュトークンを設定（長い有効期限）
    cookies().set({
      name: "refresh-token",
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1週間
    });

    return { success: true };
  }

  return { success: false, error: "ログインに失敗しました" };
}
```

### 33. トークン自動更新の仕組みを実装する

- アクセストークンの期限切れを検知したらリフレッシュトークンを使って自動更新する
- ミドルウェアでトークンの有効性をチェックし、必要に応じて更新する

```tsx
// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // 保護されたルートかチェック
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/dashboard") || request.nextUrl.pathname.startsWith("/profile");

  if (isProtectedRoute) {
    const accessToken = request.cookies.get("access-token");

    // アクセストークンがない場合はログインページへ
    if (!accessToken) {
      return redirectToLogin(request);
    }

    // トークンのJWTペイロードを検証（期限切れかどうか）
    try {
      const payload = verifyToken(accessToken.value);
      // トークンが有効ならそのまま通過
      return NextResponse.next();
    } catch (error) {
      // トークンが期限切れの場合、リフレッシュトークンで更新を試みる
      const refreshToken = request.cookies.get("refresh-token");

      if (!refreshToken) {
        return redirectToLogin(request);
      }

      try {
        // リフレッシュトークンを使って新しいアクセストークンを取得
        const response = await fetch("https://api.example.com/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: refreshToken.value }),
        });

        if (response.ok) {
          const { accessToken: newAccessToken } = await response.json();

          // レスポンスオブジェクトを作成
          const res = NextResponse.next();

          // 新しいアクセストークンをセット
          res.cookies.set({
            name: "access-token",
            value: newAccessToken,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60, // 1時間
          });

          return res;
        }
      } catch (refreshError) {
        // リフレッシュに失敗した場合はログアウト処理
        const res = redirectToLogin(request);
        res.cookies.delete("access-token");
        res.cookies.delete("refresh-token");
        return res;
      }
    }
  }

  // 保護されていないルートの場合はそのまま通過
  return NextResponse.next();
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

function verifyToken(token: string) {
  // JWTトークンの検証ロジック（実際にはjwtライブラリなどを使用）
  // トークンが有効でない場合は例外をスロー
  // ...
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/api/:path*"],
};
```

### 34. セキュリティ上の考慮事項

- リフレッシュトークンの漏洩リスクを最小化するため、以下の対策を行う
  - 一度使用したリフレッシュトークンは無効化（使い捨て方式）
  - デバイス情報やIPアドレスの検証によるトークン盗用の検知
  - リフレッシュトークン有効期限の設定を適切に行う

```tsx
// ログアウト時の両方のトークンの削除
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logout() {
  const refreshToken = cookies().get("refresh-token")?.value;

  if (refreshToken) {
    // バックエンドでリフレッシュトークンを無効化
    await fetch("https://api.example.com/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  }

  // 両方のトークンをクッキーから削除
  cookies().delete("access-token");
  cookies().delete("refresh-token");

  redirect("/login");
}
```

## React Server Actions

### 35. Server Actionsの実装原則

- Server Actionsはサーバーサイドで実行される関数として実装する
- ファイルの先頭に `'use server'` ディレクティブを追加する
- 型安全性を確保するために、入力と出力の型を明示的に定義する

```tsx
// actions.ts
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

// 入出力の型定義
export type FormState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

// バリデーションスキーマ
const formSchema = z.object({
  name: z.string().min(1, "名前は必須です"),
  email: z.string().email("有効なメールアドレスを入力してください"),
});

// Server Action
export async function submitForm(prevState: FormState, formData: FormData): Promise<FormState> {
  // フォームデータをオブジェクトに変換
  const data = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
  };

  // バリデーション
  const result = formSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    // データ処理（API呼び出しなど）
    await apiClient.createUser(result.data);

    // キャッシュの再検証
    revalidatePath("/users");

    return {
      success: true,
      message: "ユーザーが正常に作成されました",
    };
  } catch (error) {
    console.error("エラー:", error);
    return {
      success: false,
      message: "エラーが発生しました。後でもう一度お試しください。",
    };
  }
}
```

### 36. クライアントコンポーネントでのServer Actions呼び出し

- クライアントコンポーネントからServer Actionsを呼び出す際は、必ず`useTransition`を使用する
- `useActionState`を使用する場合は、アクションの呼び出しを`startTransition`でラップする
- ローディング状態を適切に管理し、ユーザーにフィードバックを提供する

```tsx
// ClientComponent.tsx
"use client";

import { useTransition, useActionState } from "react";
import { submitForm, type FormState } from "./actions";

export default function ClientComponent() {
  // トランジション管理
  const [isPending, startTransition] = useTransition();
  // アクション状態管理
  const [state, formAction] = useActionState<FormState, FormData>(submitForm, { success: false });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(() => {
      // formActionの呼び出しをトランジション内でラップ
      formAction(new FormData(event.currentTarget));
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* フォーム要素 */}

      {state.message && <div className={state.success ? "success" : "error"}>{state.message}</div>}

      <button type="submit" disabled={isPending} className={isPending ? "loading" : ""}>
        {isPending ? "処理中..." : "送信"}
      </button>
    </form>
  );
}
```

### 37. Server Actionsの注意事項とトラブルシューティング

- `useActionState`はトランジション外で呼び出すとエラーが発生するため注意
- エラー: "An async function with useActionState was called outside of a transition"
- 常にServer Actionsの呼び出しは`startTransition`内でラップする
- フォームのバリデーションエラーは、Server Actionの戻り値として返し、クライアントで表示する
- 大きなデータの送受信は避け、必要最小限の情報のみをやり取りする

```tsx
// 悪い例: トランジション外でのActionState使用
const handleSubmit = async (event) => {
  event.preventDefault();
  // エラーが発生する - トランジション外での呼び出し
  await formAction(new FormData(event.target));
};

// 良い例: トランジション内での呼び出し
const handleSubmit = (event) => {
  event.preventDefault();
  startTransition(() => {
    formAction(new FormData(event.target));
  });
};
```

### 38. アイコンライブラリの使用

- アイコンには `lucide-react` ライブラリを使用する
- アイコンのサイズは一貫性を保つために以下のクラスを使用する
  - `h-4 w-4`: 小さいアイコン（アラート内など）
  - `h-5 w-5`: 中サイズアイコン（ボタン内など）
  - `h-6 w-6`: 大きいアイコン（見出しなど）
- アイコンは単独で使用せず、必ず適切なアクセシビリティ対応を行う
  - 装飾的なアイコンには `aria-hidden="true"` を追加
  - 意味を持つアイコンには適切な `aria-label` を設定する

```tsx
// 良い例：アラート内のアイコン
<Alert variant="success">
  <CheckCircle className="h-4 w-4" aria-hidden="true" />
  <AlertDescription>操作が成功しました</AlertDescription>
</Alert>

// 良い例：ボタン内のアイコンと適切なラベル
<Button>
  <PlusIcon className="h-5 w-5 mr-2" aria-hidden="true" />
  <span>新規作成</span>
</Button>

// 良い例：スタンドアロンアイコンボタン
<IconButton aria-label="設定を開く">
  <Settings className="h-5 w-5" />
</IconButton>
```

### 39. React Hooksの依存配列管理

- `useEffect`の依存配列に関数（特に`toast`のような外部関数）を含める際は、無限ループのリスクに注意する
- 関数が依存配列に必要な場合は、`useCallback`でメモ化するか、依存配列から除外することを検討する
- ESLintの`react-hooks/exhaustive-deps`ルールの警告を無視する場合は、明確な理由をコメントで記載する

```tsx
// 悪い例：無限ループのリスク
useEffect(() => {
  if (error) {
    toast.error(error);
  }
}, [error, toast]); // toastが毎回新しい参照となり無限ループ

// 良い例：toastを依存配列から除外
useEffect(() => {
  if (error) {
    toast.error(error);
  }
}, [error]); // toastは安定した参照なので依存配列から除外可能

// 良い例：useCallbackを使用
const showError = useCallback((message: string) => {
  toast.error(message);
}, []); // toastが安定していることが前提

useEffect(() => {
  if (error) {
    showError(error);
  }
}, [error, showError]);
```

### 40. ナビゲーション方法の使い分け

- クライアントサイドナビゲーション（SPAの動作）には`useRouter().push()`を使用
- サーバーサイドでのデータ再取得が必要な場合は`window.location.href`を使用
- OAuth2のコールバックなど、完全なページリロードが必要な場合は`window.location.href`を使用

```tsx
// クライアントサイドナビゲーション（キャッシュを活用）
import { useRouter } from "next/navigation";

const router = useRouter();
router.push("/dashboard"); // SPAとして高速な遷移

// サーバーサイドの再実行が必要な場合
window.location.href = "/dashboard"; // 完全なページリロード

// OAuth2コールバックの例
useEffect(() => {
  const processCallback = async () => {
    const result = await verifyToken(token);
    // サーバーコンポーネントでのデータ再取得が必要
    window.location.href = `/connect/success?wallet=${result.address}`;
  };
}, []);
```

### 41. ConnectRPCとNext.jsキャッシュの統合

- ConnectRPCを使用する際は、Next.jsのfetchキャッシュとの相性問題に注意する
- サーバーコンポーネントでは`export const dynamic = "force-dynamic"`を設定
- トランスポート設定で`cache: "no-store"`を明示的に指定

```tsx
// page.tsx - サーバーコンポーネント
export const dynamic = "force-dynamic";
export const revalidate = 0;

// actions.ts - ConnectRPCトランスポート設定
const transport = createConnectTransport({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  interceptors: [authInterceptor],
  // キャッシュを無効化
  fetch: (input, init) => {
    return fetch(input, {
      ...init,
      cache: "no-store",
    });
  },
});
```

### 42. クリップボード機能の実装

- クリップボード機能は共通フック（`useClipboard`）として実装し、再利用性を高める
- コピー成功/失敗の視覚的フィードバックを提供する
- Clipboard APIが利用できない環境でのエラーハンドリングを実装する

```tsx
// hooks/use-clipboard.ts
export function useClipboard(resetDelay = 2000) {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!navigator?.clipboard) {
        console.warn("Clipboard API not available");
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopiedText(text);

        if (resetDelay > 0) {
          setTimeout(() => {
            setCopiedText(null);
          }, resetDelay);
        }

        return true;
      } catch (error) {
        console.error("Failed to copy:", error);
        return false;
      }
    },
    [resetDelay]
  );

  return { copy, copiedText };
}

// 使用例
const { copy, copiedText } = useClipboard();

<Button onClick={() => copy(address)}>{copiedText === address ? <CheckIcon /> : <CopyIcon />}</Button>;
```

### 43. インタラクティブボタンのUI/UX

- すべてのインタラクティブ要素に適切なカーソルスタイルを設定する
- ホバー効果とトランジションでユーザーフィードバックを提供する
- フォーカス状態を明確にし、キーボードナビゲーションをサポートする
- 無効状態では`cursor-not-allowed`を使用する

```tsx
// 良い例：完全なインタラクティブボタン
<Button
  variant="ghost"
  size="icon"
  onClick={handleAction}
  className="
    cursor-pointer
    transition-all duration-200
    hover:bg-gray-100
    focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1
    disabled:cursor-not-allowed disabled:opacity-50
    rounded
  "
  disabled={isLoading}
>
  <Icon className="h-4 w-4" />
</Button>;

// アイコンボタンのスタイル定数化
const iconButtonStyles = {
  base: "cursor-pointer transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 rounded",
  copy: "text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:ring-gray-400",
  delete: "text-red-600 hover:text-red-700 hover:bg-red-50 focus:ring-red-400",
} as const;
```
