---
title: リファレンス
---

# リファレンス

このセクションでは、プロジェクトテンプレートの詳細な技術リファレンスを提供します。

## 設定ファイル

### [Taskfileリファレンス](./taskfile/)

Taskfile.yamlの構造と利用可能なタスクの一覧について説明します。

### [設定ファイル一覧](./configuration/)

プロジェクトで使用される各種設定ファイルの詳細について説明します。

- `.devcontainer/devcontainer.json`
- `.aqua/aqua.yaml`
- `.envrc`
- `renovate.json`

### [ディレクトリ構造](./directory-structure/)

プロジェクトのディレクトリ構造と各ディレクトリの役割について説明します。

## コマンドリファレンス

主要なコマンドの使用方法：

```bash
# タスク一覧の表示
task

# ドキュメントサーバーの起動
task docs:dev

# 依存関係のインストール
aqua install
```
