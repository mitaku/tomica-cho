---
title: 環境変数の管理
description: direnvを使用した環境変数の設定方法
---

# 環境変数の管理

このプロジェクトでは、[direnv](https://direnv.net/)を使用して環境変数を管理しています。

## セットアップ

### 1. direnvのインストール

DevContainer環境では既にインストール済みですが、ローカル環境で作業する場合は以下の方法でインストールできます：

```bash
# macOS
brew install direnv

# Ubuntu/Debian
sudo apt-get install direnv

# その他のプラットフォーム
# https://direnv.net/docs/installation.html
```

### 2. シェルへの統合

使用しているシェルに応じて設定を追加します：

```bash
# bash
echo 'eval "$(direnv hook bash)"' >> ~/.bashrc

# zsh
echo 'eval "$(direnv hook zsh)"' >> ~/.zshrc

# fish
echo 'direnv hook fish | source' >> ~/.config/fish/config.fish
```

### 3. 環境変数ファイルの作成

プロジェクトルートで以下のコマンドを実行：

```bash
# サンプルファイルをコピー
cp .envrc.sample .envrc

# ファイルを編集
vim .envrc  # または好みのエディタで編集

# direnvを有効化
direnv allow
```

## 環境変数の構成

`.envrc.sample`には以下のカテゴリーの環境変数が含まれています：

### プロジェクト基本設定

- `PROJECT_NAME`: プロジェクト名
- `PROJECT_VERSION`: プロジェクトバージョン
- `ENVIRONMENT`: 環境名（development/staging/production）

### 開発環境設定

- Node.js, Python, Go用の環境変数
- 各言語固有のパス設定

### ローカル開発用ポート

- `APP_PORT`: アプリケーションポート
- `API_PORT`: APIサーバーポート
- `DB_PORT`: データベースポート
- `REDIS_PORT`: Redisポート

### データベース設定

- `DATABASE_URL`: PostgreSQL接続文字列
- `REDIS_URL`: Redis接続文字列

### 外部サービス

- GitHub, AWS, Google Cloud, OpenAI/Claude用の設定

### カスタム関数

- `check_env`: 環境変数の確認コマンド

## 使用方法

### 環境変数の確認

```bash
# カスタム関数を使用
check_env

# または直接確認
echo $PROJECT_NAME
env | grep PROJECT_
```

### 環境の切り替え

複数の環境を管理する場合：

```bash
# 開発環境用
cp .envrc.development .envrc
direnv allow

# ステージング環境用
cp .envrc.staging .envrc
direnv allow
```

## セキュリティ

### 重要な注意事項

1. **`.envrc`ファイルは絶対にコミットしない**
   - `.gitignore`で除外設定済み

2. **機密情報の管理**
   - 本番環境の認証情報は別途安全な方法で管理
   - パスワードマネージャーやシークレット管理サービスの使用を推奨

3. **チーム開発時の共有**
   - `.envrc.sample`を更新して必要な環境変数を共有
   - 実際の値は各開発者が個別に設定

## トラブルシューティング

### direnvが動作しない

```bash
# direnvのステータス確認
direnv status

# 手動で再読み込み
direnv reload

# 設定の再許可
direnv allow
```

### 環境変数が反映されない

```bash
# シェルの再起動
exec $SHELL

# direnvの再インストール
direnv version
```

## 高度な使い方

### 条件分岐

```bash
# .envrc内で条件分岐
if [[ "$USER" == "production-user" ]]; then
  export ENVIRONMENT="production"
else
  export ENVIRONMENT="development"
fi
```

### 他のファイルの読み込み

```bash
# 共通設定の読み込み
source_env .envrc.common

# 環境別設定の読み込み
source_env_if_exists .envrc.local
```

### レイアウト機能

```bash
# Python仮想環境の自動作成
layout python3

# Node.jsプロジェクト
layout node
```

## 関連ドキュメント

- [direnv公式ドキュメント](https://direnv.net/)
- [プロジェクトセットアップガイド](../getting-started/)

