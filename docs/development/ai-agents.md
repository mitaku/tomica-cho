---
title: AIエージェントとコマンド
description: プロジェクトで利用可能なカスタムエージェントとコマンドの一覧
---

# AIエージェントとコマンド

このプロジェクトでは、特定のタスクに特化したAIエージェントとカスタムコマンドを提供しています。

## 利用可能なエージェント

### @test-engineer

テスト作成に特化したエージェントです。

**特徴：**

- 複数のテストフレームワーク対応（Jest、Vitest、Pytest、Go testing等）
- ユニット、統合、E2Eテストの作成
- モック・スタブの適切な実装
- テストカバレッジを考慮した包括的なテスト

**使用例：**

```bash
# エージェントを直接呼び出す
@test-engineer ユーザー登録機能のテストを作成してください

# カスタムコマンドで呼び出す
/gen-test src/services/user.js --unit
```

### @nextjs-expert-architect

Next.js開発に特化したエージェントです。

**特徴：**

- 最新のNext.js機能とベストプラクティス
- App Router、Server Components対応
- パフォーマンス最適化の提案
- Hono統合のAPI実装

### @github-issue-manager

GitHub Issue管理に特化したエージェントです。

**特徴：**

- Issueの検索、作成、更新
- ラベル管理
- マイルストーン設定
- 一括操作

## カスタムコマンド

### テスト関連

#### `/gen-test`

テストを生成するためのコマンドです。

```bash
# 基本的な使用方法
/gen-test <ファイルまたは関数名> [オプション]

# 例
/gen-test src/utils/validator.js
/gen-test UserService.createUser --unit
/gen-test "ログイン機能" --e2e
```

**オプション：**

- `--unit` - ユニットテストのみ作成
- `--integration` - 統合テストを作成
- `--e2e` - E2Eテストを作成
- `--all` - すべてのタイプのテストを作成
- `--coverage` - エッジケースを含む包括的なテスト

### プルリクエスト関連

#### `/create-pr`

プルリクエストの作成を支援します。

```bash
/create-pr
/create-pr -p  # ブランチをプッシュしてPR作成
/create-pr -u  # 既存PRの説明を更新
```

### 仕様駆動開発（Kiro）

#### `/kiro/spec-init`

仕様の初期化

#### `/kiro/spec-requirements`

要件定義の作成

#### `/kiro/spec-design`

設計仕様の作成

#### `/kiro/spec-tasks`

タスクの洗い出し

#### `/kiro/spec-status`

進捗状況の確認

### その他のコマンド

#### `/gemini-search`

Gemini APIを使用した検索

#### `/what-time-is-it`

現在時刻の確認（サンプルコマンド）

## エージェントの作成方法

新しいエージェントを作成するには：

1. `.claude/agents/`ディレクトリに新しいMarkdownファイルを作成
2. YAMLフロントマターで`name`、`description`、`color`を定義
3. エージェントの詳細な指示を記述

例：

```yaml
---
name: my-agent
description: 特定タスク用のカスタムエージェント
color: blue
---
あなたは〇〇の専門家です...
```

## コマンドの作成方法

新しいコマンドを作成するには：

1. `.claude/commands/`ディレクトリに新しいMarkdownファイルを作成
2. YAMLフロントマターで`name`と`description`を定義
3. 使用方法と実行内容を記述

例：

```yaml
---
name: my-command
description: カスタムコマンドの説明
---

## Usage
/my-command <引数>

## Agent Invocation
@my-agent {{PROMPT}}
```

## ベストプラクティス

### エージェント使用時

1. **適切なエージェントの選択**
   - タスクに最も適したエージェントを選ぶ
   - 汎用的なタスクは通常のClaudeで対応

2. **明確な指示**
   - 具体的な要件を伝える
   - 期待する出力形式を明示

3. **コンテキストの提供**
   - 関連するファイルパスを含める
   - プロジェクトの制約事項を伝える

### コマンド使用時

1. **引数の活用**
   - オプションを使って出力をカスタマイズ
   - 複数のファイルを一度に処理

2. **組み合わせ**
   - 複数のコマンドを連携して使用
   - ワークフローの自動化

## トラブルシューティング

### エージェントが期待通りに動作しない

- エージェント定義ファイルの構文を確認
- YAMLフロントマターが正しいか確認
- Claude Codeを再起動

### コマンドが認識されない

- コマンドファイルが`.claude/commands/`に存在するか確認
- ファイル名とコマンド名が一致しているか確認
- 構文エラーがないか確認

## 関連ドキュメント

- [Claude Code公式ドキュメント](https://docs.anthropic.com/en/docs/claude-code)
- [仕様駆動開発ガイド](./spec-driven-development/)
- [プロジェクトAIガイドライン](/CLAUDE.md)
