# Setup aqua Composite Action

aquaのセットアップとキャッシュを行うComposite Actionです。

## 使用方法

```yaml
- name: Setup aqua
  uses: ./.github/actions/setup-aqua
```

## Inputs

| Name                | Description            | Required | Default                   |
| ------------------- | ---------------------- | -------- | ------------------------- |
| `aqua_version`      | aquaのバージョン       | No       | `v2.53.6`                 |
| `working_directory` | aquaの作業ディレクトリ | No       | `${{ github.workspace }}` |

## 機能

1. **aqua-installerの実行**
   - 指定されたバージョンのaquaをインストール
   - `AQUA_CONFIG`環境変数を自動設定

2. **キャッシュ機能**
   - `~/.local/share/aquaproj-aqua`をキャッシュ
   - `aqua.yaml`と`aqua-checksums.json`のハッシュをキーに使用
   - OS・アーキテクチャ別にキャッシュを分離

## カスタマイズ例

### 特定のバージョンを使用

```yaml
- name: Setup aqua
  uses: ./.github/actions/setup-aqua
  with:
    aqua_version: v2.54.0
```

### 異なるディレクトリで実行

```yaml
- name: Setup aqua
  uses: ./.github/actions/setup-aqua
  with:
    working_directory: ${{ github.workspace }}/subproject
```
