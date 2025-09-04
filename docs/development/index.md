---
title: 開発手法
---

# 開発手法

このセクションでは、効率的で品質の高い開発を実現するための手法とツールについて説明します。

## 開発プロセス

### [仕様駆動開発（Spec-Driven Development）](./spec-driven-development/)

Claude CodeのSlash
Commandsを活用した仕様駆動開発の手法について詳しく説明します。各開発フェーズで適切なコマンドを使用することで、体系的かつ品質の高い開発プロセスを実現できます。

### [AI開発支援ツール](./ai-development/)

AIアシスタント（Claude、GitHub
Copilotなど）を効果的に活用するためのルールファイル生成ツールについて説明します。

### [環境変数の管理](./environment-variables/)

direnvを使用した環境変数の管理方法について説明します。プロジェクトごとに異なる環境変数を安全かつ効率的に管理する方法を学べます。

### [AIエージェントとコマンド](./ai-agents/)

プロジェクトで利用可能なカスタムエージェント（@test-engineer等）とコマンド（/test等）の使用方法について説明します。

## ベストプラクティス

- 仕様を先に定義してから実装を開始する
- AIアシスタントと協働する際は明確なルールを設定する
- 環境変数は.envrcで管理し、機密情報は絶対にコミットしない
- 定期的にドキュメントを更新する

## 関連リソース

- [GitHub: claude-code-spec](https://github.com/gotalab/claude-code-spec)
- [Zenn: 仕様駆動開発の実践](https://zenn.dev/gotalab/articles/3db0621ce3d6d2)
