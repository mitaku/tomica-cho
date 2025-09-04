---
title: CI/CD
---

# CI/CD

このセクションでは、継続的インテグレーション（CI）と継続的デリバリー（CD）の設定について説明します。

## 自動化ワークフロー

### [GitHub Actions設定](./github-actions/)

プルリクエスト時の自動チェック、ビルド、テストの設定について説明します。

### [依存関係の自動更新（Renovate）](./renovate/)

Renovateを使用した依存関係の自動更新とセキュリティパッチの適用について説明します。

### [セキュリティ設定](./security/)

GitHub Appの設定、Branch Protection
Rules、セキュリティポリシーについて説明します。

## 主な機能

- **統合ワークフロー**: PR専用の単一ワークフローで全チェックを管理
- **自動修正**: Auto CorrectでGitHub Actionsを自動的にcommit hashに固定
- **効率的なCI**: Path Filterで変更されたファイルに応じて必要なジョブのみ実行
- **セキュリティ強化**: aqua checksumsでパッケージの整合性を検証

## セットアップ手順

詳細な設定手順は[.github/SECURITY.md](/.github/SECURITY.md)を参照してください。
