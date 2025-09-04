# Google OAuth認証実装

**機能名**: Google OAuth認証のみの実装
**日付**: 2025-09-04
**概要**: Better Authを使用してGoogle OAuth認証のみを実装し、メールパスワード認証を無効化

## 変更点

### 1. 認証設定の変更
- `apps/server/src/lib/auth.ts`
  - `emailAndPassword.enabled: false` でメールパスワード認証を無効化
  - Google OAuthプロバイダーを設定

### 2. ログインUIの変更
- `apps/web/src/routes/login.tsx`
  - メールパスワードフォームを削除
  - Google認証ボタンのみを表示
  - `authClient.signIn.social()` メソッドを使用

### 3. 環境変数の設定
- `.env` ファイルに以下を追加:
  - `GOOGLE_CLIENT_ID`
  - `GOOGLE_CLIENT_SECRET`
  - `BETTER_AUTH_SECRET`
  - `BETTER_AUTH_URL`

### 4. データベースマイグレーション
- Better Auth用の`verification`テーブルを追加
- `wrangler d1 migrations apply` で適用

## 問題と解決

### 問題1: Cloudflare Workersでの環境変数アクセス
- **問題**: `process.env`はCloudflare Workersでは使用できない
- **現状**: Wrangler devサーバーでは`.env`ファイルから自動的に環境変数が読み込まれる
- **注意**: 本番環境では`wrangler secret put`でシークレットを設定する必要がある

### 問題2: 404エラーの発生
- **問題**: `/api/auth/**`エンドポイントが404を返す
- **原因**: Better Authのハンドラーが正しく初期化されていない可能性
- **現状調査中**: auth.handler()が正しくリクエストを処理していない

## 副作用
- ユーザーはGoogleアカウントのみでログイン可能
- 既存のメールパスワード認証は使用不可

## 関連ファイル
- `/workspace/projects/my-tomica/apps/server/src/lib/auth.ts`
- `/workspace/projects/my-tomica/apps/server/src/index.ts`
- `/workspace/projects/my-tomica/apps/web/src/routes/login.tsx`
- `/workspace/projects/my-tomica/apps/web/src/lib/auth-client.ts`
- `/workspace/projects/my-tomica/apps/server/.env`
- `/workspace/projects/my-tomica/docs/google-oauth-setup.md`

## 今後の課題
- Better AuthのCloudflare Workers対応を確認
- 認証エンドポイントの404エラーを解決
- 本番環境へのデプロイ手順を確立