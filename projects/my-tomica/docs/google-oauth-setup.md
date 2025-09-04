# Google OAuth認証設定ガイド

## 1. Google Cloud Consoleでの設定

### 1.1 プロジェクトの作成/選択
1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成、または既存のプロジェクトを選択

### 1.2 OAuth 2.0クライアントIDの作成
1. 左側のメニューから「APIとサービス」→「認証情報」を選択
2. 「認証情報を作成」→「OAuthクライアントID」をクリック
3. アプリケーションの種類：「ウェブアプリケーション」を選択
4. 名前：「Tomica Collection Manager」など任意の名前を入力

### 1.3 リダイレクトURIの設定
以下のURIを「承認済みのリダイレクトURI」に追加：

#### 開発環境
```
http://localhost:3000/api/auth/callback/google
```

#### 本番環境（Cloudflare Workers）
```
https://your-domain.workers.dev/api/auth/callback/google
```

### 1.4 認証情報の取得
作成後に表示される以下の情報をコピー：
- クライアントID
- クライアントシークレット

## 2. アプリケーション環境変数の設定

### 2.1 開発環境（.env）
`apps/server/.env`ファイルに以下を追加：

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

### 2.2 本番環境（Cloudflare Workers）
Wranglerを使用してシークレットを設定：

```bash
# サーバーディレクトリに移動
cd apps/server

# Google OAuth認証情報を設定
wrangler secret put GOOGLE_CLIENT_ID
# プロンプトが表示されたらクライアントIDを入力

wrangler secret put GOOGLE_CLIENT_SECRET  
# プロンプトが表示されたらクライアントシークレットを入力
```

## 3. その他の必要な環境変数

以下の環境変数も設定が必要です：

```env
# 認証用シークレットキー（ランダムな文字列）
BETTER_AUTH_SECRET=your_random_secret_key_here

# 認証のベースURL
BETTER_AUTH_URL=http://localhost:3000  # 開発環境
# BETTER_AUTH_URL=https://your-domain.workers.dev  # 本番環境

# CORS設定
CORS_ORIGIN=http://localhost:5173  # 開発環境
# CORS_ORIGIN=https://your-frontend-domain.com  # 本番環境
```

## 4. 動作確認

1. サーバーを起動：
```bash
cd apps/server
bun run dev
```

2. Webアプリケーションを起動：
```bash
cd apps/web
bun run dev
```

3. ブラウザで http://localhost:5173/login にアクセス
4. 「Googleでログイン」ボタンをクリック
5. Googleアカウントでログイン
6. 正常にダッシュボードにリダイレクトされることを確認

## トラブルシューティング

### エラー: "redirect_uri_mismatch"
- Google Cloud ConsoleでリダイレクトURIが正しく設定されているか確認
- URLの末尾にスラッシュがないか確認（`/api/auth/callback/google`が正しい）

### エラー: "invalid_client"
- クライアントIDとクライアントシークレットが正しくコピーされているか確認
- 環境変数が正しく読み込まれているか確認

### ログイン後にリダイレクトされない
- `BETTER_AUTH_URL`と`CORS_ORIGIN`が正しく設定されているか確認
- ブラウザのコンソールでエラーメッセージを確認