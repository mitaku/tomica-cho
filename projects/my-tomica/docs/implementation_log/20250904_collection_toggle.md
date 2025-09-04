# コレクション管理機能実装

**機能名**: トミカコレクション保有状態トグル機能
**日付**: 2025-09-04
**概要**: トミカコレクションページで各トミカの保有状態を切り替える機能を実装

## 変更点

### 実装したファイル
1. **ビットマップユーティリティ** (`apps/server/src/lib/bitmap.ts`)
   - 20,000台まで対応するビットマップ実装
   - toggle, setMultiple, count, toArrayなどのメソッド

2. **データベーススキーマ** (`apps/server/src/db/schema/collections.ts`)
   - userCollectionsテーブル: ビットマップ形式でコレクション保存
   - collectionStatsテーブル: 統計情報保存

3. **APIルーター** (`apps/server/src/routers/collections.ts`)
   - getMyCollection: コレクション取得
   - toggleOwned: 保有状態トグル
   - bulkUpdate: 一括更新
   - updateVisibility: 公開設定

4. **トミカサービス** (`apps/server/src/lib/tomica-service.ts`)
   - マスターデータ管理
   - 検索・フィルタリング

5. **フロントエンド** (`apps/web/src/routes/collection.tsx`)
   - React Query使用
   - グリッド/リスト表示
   - 検索・フィルター機能

6. **サンプルデータ** (`apps/server/src/data/tomica-master.json`)
   - 20件のトミカサンプルデータ

## 遭遇した問題と解決策

### 問題1: TRPCクライアントエラー
- **症状**: 「contextMap[utilName] is not a function」エラー
- **原因**: TRPCのmutationを誤った方法で呼び出し
- **解決**: `trpc.collections.toggleOwned.mutate`ではなく`trpcClient.collections.toggleOwned.mutate`を使用

### 問題2: パラメータ型エラー
- **症状**: 「Invalid input: expected number, received object」
- **原因**: mutationFnに渡すパラメータ型の不一致
- **解決**: `toggleOwned.mutate({ tomicaId })`を`toggleOwned.mutate(tomicaId)`に修正

### 問題3: UIが更新されない
- **症状**: トグル成功後もUIがリロードするまで反映されない
- **原因**: React Queryのキャッシュ無効化のキーが不一致
- **解決策**:
  1. 正しいクエリキーを使用: `trpc.collections.getMyCollection.queryOptions().queryKey`
  2. 楽観的更新（Optimistic Update）を実装
  3. onMutateで即座にUIを更新し、エラー時はロールバック

## 実装のポイント

### 楽観的更新の実装
```typescript
onMutate: async (tomicaId) => {
  const queryKey = trpc.collections.getMyCollection.queryOptions().queryKey;
  await queryClient.cancelQueries({ queryKey });
  
  const previousData = queryClient.getQueryData(queryKey);
  
  queryClient.setQueryData(queryKey, (old: any) => {
    // ビットマップの更新ロジック
  });
  
  return { previousData, queryKey };
}
```

### React Query + tRPCの正しい使い方
- クエリ: `useQuery(trpc.endpoint.queryOptions())`
- ミューテーション: `trpcClient.endpoint.mutate()`を使用
- キャッシュ無効化: `queryOptions().queryKey`を使用

## 副作用
- データベーステーブルの作成が必要
- マイグレーション実行が必要

## 関連ファイル
- `/workspace/projects/my-tomica/apps/server/src/routers/collections.ts`
- `/workspace/projects/my-tomica/apps/server/src/lib/bitmap.ts`
- `/workspace/projects/my-tomica/apps/server/src/db/schema/collections.ts`
- `/workspace/projects/my-tomica/apps/web/src/routes/collection.tsx`
- `/workspace/projects/my-tomica/apps/server/src/lib/trpc.ts`