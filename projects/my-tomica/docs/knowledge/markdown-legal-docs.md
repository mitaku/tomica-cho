# Markdownによる法的文書管理

## 概要

法的文書（利用規約、プライバシーポリシー、免責事項など）をMarkdownファイルで管理し、React内で動的にレンダリングする仕組みについて記載します。

## なぜMarkdownを使うのか

### メリット

1. **編集の容易性**
   - HTMLタグを書く必要がない
   - 誰でも簡単に編集できる
   - 構造化された文書を簡潔に記述できる

2. **保守性の向上**
   - 文書の内容とスタイルの分離
   - バージョン管理が容易（Gitでの差分確認がしやすい）
   - 一括してスタイル変更が可能

3. **開発効率の向上**
   - ページコンポーネントの簡素化（20行以下に削減）
   - 共通コンポーネントによる一元管理
   - 新しい法的ページの追加が簡単

4. **一貫性の確保**
   - すべての法的文書で統一されたスタイル
   - ダークモード対応も一箇所で管理

## 実装方法

### 1. 必要なパッケージ

```bash
bun add react-markdown remark-gfm
```

- `react-markdown`: MarkdownをReactコンポーネントとして表示
- `remark-gfm`: GitHub Flavored Markdown（テーブル、チェックボックスなど）のサポート

### 2. ディレクトリ構造

```
apps/web/
├── public/
│   └── legal/              # 法的文書のMarkdownファイル
│       ├── disclaimer.md   # 免責事項
│       ├── terms.md       # 利用規約
│       └── privacy.md     # プライバシーポリシー
├── src/
│   ├── components/
│   │   └── markdown-page.tsx  # 汎用Markdownレンダリングコンポーネント
│   └── routes/
│       ├── disclaimer.tsx     # 免責事項ページ（簡素化）
│       ├── terms.tsx         # 利用規約ページ（簡素化）
│       └── privacy.tsx       # プライバシーポリシーページ（簡素化）
```

### 3. 汎用Markdownコンポーネント

```typescript
// components/markdown-page.tsx
interface MarkdownPageProps {
  title: string;              // ページタイトル
  icon?: LucideIcon;         // アイコン（オプション）
  iconColor?: string;        // アイコンの色（オプション）
  markdownUrl: string;       // MarkdownファイルのURL
}
```

主な機能：
- Markdownファイルを非同期で読み込み
- ローディング状態の表示
- エラーハンドリング
- カスタムスタイリング
- ダークモード対応

### 4. ページコンポーネントの簡素化

Before (約100行):
```typescript
// 長大なJSXの直接記述
export default function Disclaimer() {
  return (
    <Card>
      <CardContent>
        <section>
          <h2>サービスの性質について</h2>
          <p>...</p>
        </section>
        // ... 多数のセクション
      </CardContent>
    </Card>
  );
}
```

After (約20行):
```typescript
export default function Disclaimer() {
  return (
    <MarkdownPage
      title="免責事項"
      icon={AlertTriangle}
      iconColor="text-yellow-600"
      markdownUrl="/legal/disclaimer.md"
    />
  );
}
```

## Markdownファイルの書き方

### 基本構造

```markdown
# メインタイトル

## セクション1

本文テキスト

- リスト項目1
- リスト項目2

## セクション2

1. 番号付きリスト1
2. 番号付きリスト2

---

最終更新日: 2025年1月9日
```

### スタイリングのカスタマイズ

ReactMarkdownのcomponentsプロパティでカスタムレンダリング：

```typescript
components={{
  h1: ({ children }) => (
    <h1 className="text-2xl font-bold mb-4">{children}</h1>
  ),
  p: ({ children }) => (
    <p className="text-muted-foreground mb-4">{children}</p>
  ),
  // ... 他の要素
}}
```

## ベストプラクティス

### 1. Markdownファイルの管理

- 法的文書は`public/legal/`ディレクトリに集約
- ファイル名は内容を表す簡潔な英語名
- 日本語は本文のみで使用

### 2. 更新履歴の記載

```markdown
---

制定日: 2025年1月9日
最終更新日: 2025年1月9日
```

### 3. 外部リンクの扱い

```markdown
[Googleプライバシーポリシー](https://policies.google.com/privacy)
```

自動的に`target="_blank"`と`rel="noopener noreferrer"`が付与されます。

### 4. セキュリティ

- react-markdownはデフォルトでXSS対策済み
- HTMLタグは自動的にサニタイズされる
- スクリプトの実行は防止される

## トラブルシューティング

### Markdownが表示されない

1. ファイルパスを確認（publicディレクトリからの相対パス）
2. 開発サーバーの再起動
3. ネットワークタブでファイルの読み込みを確認

### スタイルが適用されない

1. Tailwind CSSのクラス名を確認
2. proseクラスの設定を確認
3. ダークモードクラス（dark:prose-invert）の確認

## 将来の拡張

### 1. CMSとの連携

Markdownファイルをローカルではなく、外部CMSから取得：

```typescript
const content = await fetch(`${CMS_URL}/legal/${document}.md`);
```

### 2. 多言語対応

```
public/legal/
├── ja/
│   ├── disclaimer.md
│   └── terms.md
└── en/
    ├── disclaimer.md
    └── terms.md
```

### 3. バージョン管理

更新履歴の自動管理とロールバック機能の実装。

## まとめ

Markdownによる法的文書管理は、開発効率と保守性を大幅に向上させます。編集が容易で、スタイルの一元管理が可能になり、新しいページの追加も簡単です。react-markdownのセキュリティ機能により、安全な動的レンダリングが実現できます。