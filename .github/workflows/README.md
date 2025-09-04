# GitHub Actions ワークフロー

このディレクトリには、プロジェクトの自動化を行うGitHub Actionsワークフローが含まれています。

## 設計思想

- **PRベースの開発フロー**: すべての変更はPull Request経由でmainブランチに統合
- **単一の統合ワークフロー**: PR用のチェックを1つのワークフローに集約
- **効率的な実行**: Path filterで必要なジョブのみ実行
- **DRY原則**: Composite Actionで共通処理を再利用

## ワークフロー一覧

### 🔄 pr.yaml

Pull Request用の統合ワークフロー。すべてのPRチェックを1つのワークフローで管理します。

**トリガー:**

- Pull Request (opened, synchronize, reopened)

**ジョブ:**

- `changes`: ファイル変更の検出
- `lint`: aquaツールを使用したlint（コード/設定変更時）
- `actionlint`: GitHub Actionsのlint（ワークフロー変更時）
- `security-scan`: Trivyによるセキュリティスキャン（全PR）
- `update-aqua-checksums`: aqua-checksums.jsonの自動更新（Renovate PR時）
- `enable-auto-merge`: 依存関係更新の自動マージ（Renovate/Dependabot PR時）
- `status-check`: **最重要** - すべてのジョブの完了を確認（Branch Protection用）

**重要**: `status-check`ジョブはすべての他のジョブに依存しているため、Branch Protectionでこれ1つを必須にするだけで、すべてのチェックが確実に実行されます。

### 🔒 auto-correct.yaml

Pull Request時にコードの自動修正を行います。現在はGitHub Actionsのバージョン固定のみ実施。

**トリガー:**

- Pull Requestでワークフローファイルが変更された時

**動作:**

- pinact（aquaで管理）を使用してActionsをcommit hashに固定
- ghcp（aquaで管理）を使用して変更をPRブランチに安全にコミット
- PR内で自動修正の内容を確認可能

**拡張可能な修正:**
pathsとステップを追加することで、他の自動修正も統合可能：

- コードフォーマッター（gofmt、prettier等）
- import文の整理（goimports等）
- その他の自動修正ツール

## Branch Protection設定

統合されたワークフローのおかげで、Branch Protectionの設定が大幅に簡略化されました：

### 個人開発の場合

必須チェック:

- `status-check` のみ

### チーム開発の場合

必須チェック:

- `status-check` のみ
- プラス承認要件

## Path Filters

`pr.yaml`では以下のpath filterを使用して、変更されたファイルに応じて必要なジョブのみを実行します：

- **aqua**: `.aqua/**`, `Taskfile.yaml`, `taskfiles/**`
- **workflows**: `.github/workflows/**`
- **code**: プログラムファイル全般（.js, .ts, .py, .go など）
- **docs**: ドキュメントファイル（.md, docs/\*\*）

## Composite Actions

### 🔧 setup-aqua

aquaのセットアップとキャッシュを行うComposite Actionです。すべてのワークフローで共通して使用されます。

**場所**: `.github/actions/setup-aqua/action.yaml`

**機能**:

- aqua-installerを使用したaquaのインストール
- ツールのキャッシュ管理（OS・アーキテクチャ別）
- AQUA_CONFIG環境変数の自動設定

**使用例**:

```yaml
- name: Setup aqua
  uses: ./.github/actions/setup-aqua
  # デフォルトでv2.53.6がインストールされます
```

## 必要なシークレット

- `GH_APP_ID`: GitHub AppのID
- `GH_APP_PRIVATE_KEY`: GitHub Appの秘密鍵

## Renovateとの連携

### aquaパッケージ更新フロー

1. **Renovate**が`.aqua/aqua.yaml`の更新を検知
2. **PR作成**時に`update-aqua-checksums`ジョブが自動実行
3. **checksumファイル**が自動更新されてPRにコミット
4. **自動マージ**条件を満たせば自動的にマージ

### 設定のポイント

- aquaパッケージはグループ化して一括更新
- 開発ツール（actionlint, pinact, ghcp）は積極的に更新
- GitHub Actionsは手動承認（Auto Correctで自動pin）

## カスタマイズ

### 新しいジョブの追加

新しいジョブを追加する場合は、必ず`pr.yaml`の`status-check`ジョブの`needs`リストに追加してください：

```yaml
status-check:
  needs:
    - changes
    - lint
    - actionlint
    - security-scan
    - update-aqua-checksums
    - enable-auto-merge
    - your-new-job # 新しいジョブを追加
```

### 自動マージ条件の変更

`enable-auto-merge`ジョブ内のロジックを編集して、自動マージの条件をカスタマイズできます。

### Auto Correctに新しい修正を追加

`auto-correct.yaml`を拡張して、他の自動修正ツールを統合できます：

1. **pathsに対象ファイルを追加**:

```yaml
on:
  pull_request:
    paths:
      - ".github/workflows/*.yaml"
      - ".github/workflows/*.yml"
      - "**/*.go" # Goファイルを追加
      - "**/*.md" # Markdownファイルを追加
```

2. **修正ステップを追加**:

```yaml
- name: Run gofmt
  run: |
    if git diff --name-only origin/main | grep -q '\.go$'; then
      gofmt -w .
    fi

- name: Run prettier
  run: |
    if git diff --name-only origin/main | grep -q '\.md$'; then
      npx prettier --write "**/*.md"
    fi
```

Auto Correctは自動的にPRブランチに修正をコミットするため、PRの中で変更内容を確認できます。
