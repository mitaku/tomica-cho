# ドキュメントサイト

このディレクトリは[Lume](https://lume.land/)を使用したドキュメントサイトです。

## セットアップ

```bash
# 依存関係のキャッシュ
task docs:cache
```

## 開発

```bash
# 開発サーバー起動（ホットリロード付き）
task docs:dev
```

http://localhost:8080 でドキュメントサイトが確認できます。

## ビルド

```bash
# 本番ビルド
task docs:build

# ビルド結果のプレビュー（ポート8081）
task docs:preview
```

## 機能

- 🔍 **日本語検索**: Pagefind による高速な全文検索
- 🎨 **シンタックスハイライト**: コードブロックの自動ハイライト
- 📊 **Mermaidダイアグラム**:
  フローチャート、シーケンス図、ガントチャートなどに対応
- 📱 **レスポンシブデザイン**: モバイル対応
- 🚀 **高速**: Deno + Lume による高速なビルドとサーバー

## ディレクトリ構成

```
docs/
├── _config.ts         # Lume設定
├── _data/            # グローバルデータ
├── _includes/        # レイアウトテンプレート
├── _site/            # ビルド出力（gitignore）
├── deno.json         # Denoプロジェクト設定
├── index.md          # トップページ
└── styles/           # CSS
```

## ドキュメントの追加

1. Markdownファイルを作成（例: `new-doc.md`）
2. Front matterでメタデータを設定:
   ```markdown
   ---
   title: 新しいドキュメント
   ---
   ```
   ※ `title`はブラウザのタブに表示されますが、ページ本文には表示されません
3. ページタイトルはMarkdown内で記述:
   ```markdown
   # 新しいドキュメント
   ```
4. `_includes/layout.njk`のナビゲーションに追加

## Mermaidダイアグラムの使用

Markdownファイル内で `mermaid` コードブロックを使用：

````markdown
```mermaid
graph TD
    A[開始] --> B{条件}
    B -->|はい| C[処理1]
    B -->|いいえ| D[処理2]
```
````

対応しているダイアグラム：

- フローチャート (`graph`)
- シーケンス図 (`sequenceDiagram`)
- ガントチャート (`gantt`)
- 円グラフ (`pie`)
- クラス図 (`classDiagram`)
- など

## Markdownのフォーマット

Markdownファイルは自動的にフォーマットされます（Claude Code使用時）:

- `.claude/settings.json`のhooksで`deno fmt`が自動実行

手動でフォーマットする場合:

```bash
# TypeScript、JavaScript、Markdownのフォーマット
task lint:deno:fmt
```

## Lumeのアップグレード

```bash
task docs:upgrade
```
