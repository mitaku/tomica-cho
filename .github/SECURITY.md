# セキュリティ設定ガイド

このドキュメントでは、GitHub Actions、Renovate、aqua、pinactを使用したセキュアな開発環境の設定について説明します。

## 開発スタイルの選択

このガイドは**個人開発**と**チーム開発**の両方に対応しています：

- **個人開発**: 最小限の設定で、自動化とセキュリティのバランスを重視
- **チーム開発**: より厳格なレビュープロセスと権限管理を実装

該当する設定を選択して進めてください。

## 必要な設定

### 1. GitHub App の作成

aqua-checksumsの自動更新とpinactワークフローを動作させるために、GitHub Appを作成する必要があります。

**重要**: この設定を行わないと、GitHub Actionsのトークン生成ステップで「Could not retrieve installation」エラーが発生します。

1. GitHub Settings > Developer settings > GitHub Apps で新しいAppを作成
   - Webhook: Active => false
2. 以下の権限を設定：
   - Repository permissions:
     - Actions: Read-Only
     - Contents: Read and write
     - Pull requests: Read and write
3. AppをインストールしてPrivate Keyを生成
4. 以下のシークレットをリポジトリに設定：
   - `GH_APP_ID`: GitHub AppのApp ID
   - `GH_APP_PRIVATE_KEY`: 生成したPrivate Key

### 2. Branch Protection Rules

mainブランチの保護ルールは、開発スタイルに応じて設定します：

#### 個人開発の場合

`Settings > Branches > Add rule` から設定：

**Branch name pattern**: `main`

- ✅ **Require a pull request before merging**
  - ❌ Require approvals（無効のまま）
  - ❌ Dismiss stale pull request approvals（無効のまま）
  - ✅ Restrict who can dismiss pull request reviews（有効化推奨）
- ✅ **Require status checks to pass before merging**
  - ✅ Require branches to be up to date before merging
  - 必須チェック:
    - `status-check` （これ1つだけでOK：他のすべてのジョブに依存）
- ❌ **Require conversation resolution before merging**（無効のまま）
- ✅ **Do not allow bypassing the above settings**

💡 **ポイント**: 個人開発でも最低限のチェックを通すことで、品質を保ちます。

#### チーム開発の場合

`Settings > Branches > Add rule` から設定：

**Branch name pattern**: `main`

- ✅ **Require a pull request before merging**
  - ✅ Require approvals: **1**以上
  - ✅ Dismiss stale pull request approvals when new commits are pushed
  - ✅ Require review from CODEOWNERS（CODEOWNERSファイルがある場合）
  - ✅ Require approval of the most recent reviewable push
- ✅ **Require status checks to pass before merging**
  - ✅ Require branches to be up to date before merging
  - 必須チェック:
    - `status-check` （これ1つだけでOK：他のすべてのジョブに依存）
- ✅ **Require conversation resolution before merging**
- ✅ **Do not allow bypassing the above settings**

##### Renovate用ブランチ保護（チーム開発のみ推奨）

**Branch name pattern**: `renovate/*`

- ✅ **Restrict who can push to matching branches**
  - 許可するユーザー/App:
    - `renovate[bot]`
    - GitHub App（aqua-checksums更新用）
- ✅ **Allow deletions**
- ✅ **Allow force pushes**
  - From: `renovate[bot]` のみ
- ✅ **Do not allow bypassing the above settings**

### 3. リポジトリ基本設定

`Settings > General` から以下の設定を有効化することを**強く推奨**します：

#### 必須設定

- ✅ **Allow auto-merge**
  - 自動マージ機能を有効化
  - Renovateや依存関係更新の自動マージに必要
  - `.github/workflows/pr.yaml`の`enable-auto-merge`ジョブが使用

- ✅ **Automatically delete head branches**
  - マージ後のブランチ自動削除
  - Renovateのブランチが溜まるのを防ぐ
  - クリーンなリポジトリ管理に必須

これらの設定を有効にしないと：

- 自動マージ機能が動作せず、手動マージが必要になる
- 古いブランチが蓄積してリポジトリが散らかる
- Renovateの効率的な運用ができない

### 4. Renovate の有効化

1. [Renovate App](https://github.com/apps/renovate) をインストール
2. このリポジトリへのアクセスを許可
3. Renovateが自動的に`renovate.json`を検出してPRを作成開始

### 5. automerge設定（オプション）

#### 個人開発での自動マージ

2つの自動マージ方式を併用できます：

1. **GitHub Native Auto-merge**（推奨）
   - `.github/workflows/pr.yaml`内で自動的に有効化
   - パッチ更新とdevDependenciesのマイナー更新で動作
   - GitHub Appトークンを使用してセキュアに実行

2. **Renovate automerge**
   - `renovate.json`で設定済み
   - GitHub App権限に**Pull requests: Read and write**を追加で有効化

#### aquaパッケージの自動更新戦略

Renovateによるaquaパッケージの更新は以下のように最適化されています：

1. **自動マージ対象**
   - aquaパッケージのパッチ・マイナー更新
   - 開発ツール（actionlint, pinact, ghcp）のすべての更新
   - aqua-registryの更新（高優先度）

2. **グループ化**
   - 一般的なaquaパッケージ：`aqua packages`グループ
   - 開発ツール：`aqua dev tools`グループ

3. **更新フロー**
   - Renovate PRが作成される
   - `.github/workflows/pr.yaml`の`update-aqua-checksums`ジョブが自動実行
   - checksumが更新されてPRにコミット
   - 条件を満たせば自動マージ

#### チーム開発での自動マージ

チーム開発では、重要度の低い更新のみ自動マージを推奨：

- パッチ更新のみ自動マージ
- devDependenciesのマイナー更新のみ自動マージ
- 本番依存関係のメジャー/マイナー更新は手動レビュー必須

### 6. セキュリティベストプラクティス

#### aqua checksums

- `.aqua/aqua.yaml`でchecksumが有効になっていることを確認
- `.aqua/aqua-checksums.json`は必ずコミット
- Renovate PRでは自動的にchecksumsが更新される

#### GitHub Actions

- すべてのActionsはAuto Correctワークフローで自動的にcommit hashに固定
- ghcpを使用して安全にPRブランチへコミット
- 最小限の権限のみを付与
- `GITHUB_TOKEN`の代わりにGitHub App tokenを使用
- ghalintによるセキュリティポリシーチェック（PRごとに自動実行）

#### 依存関係の更新

- パッチ更新は自動マージ
- マイナー更新（devDependencies）は自動マージ
- メジャー更新は手動承認が必要

## トラブルシューティング

### aqua-checksums更新が失敗する場合

- GitHub App の権限を確認
- `GH_APP_ID`と`GH_APP_PRIVATE_KEY`が正しく設定されているか確認

### auto-correctワークフローが失敗する場合

- pinactの最新バージョンを確認
- GitHub App tokenの権限（contents: write）を確認
- mainブランチの保護設定でGitHub Appからのpushが許可されているか確認

### Renovate PRが作成されない場合

- Renovate Appがインストールされているか確認
- `renovate.json`の構文エラーをチェック
- Renovate Dashboard を確認

## メンテナンス

### Composite Actionの更新

`.github/actions/setup-aqua/action.yaml`のaquaバージョンは定期的に更新が必要です：

```yaml
default: v2.53.6 # TODO: 定期的に最新版に更新
```

最新版の確認方法：

```bash
curl -s https://api.github.com/repos/aquaproj/aqua/releases/latest | jq -r .tag_name
```

### ワークフローの共通化

新しいワークフローを追加する際は、aquaのセットアップには必ずComposite Actionを使用してください：

```yaml
- name: Setup aqua
  uses: ./.github/actions/setup-aqua
```

## 参考リンク

- [aqua Documentation](https://aquaproj.github.io/)
- [Renovate Documentation](https://docs.renovatebot.com/)
- [pinact Documentation](https://github.com/suzuki-shunsuke/pinact)
- [ghalint Documentation](https://github.com/suzuki-shunsuke/ghalint)
- [GitHub Actions Security Hardening](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions)
