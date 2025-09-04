import { useQuery } from "@tanstack/react-query";
import { Calendar, Eye, EyeOff, Package } from "lucide-react";
import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/utils/trpc";

export function meta() {
  return [
    { title: "公開コレクション | トミカ帳" },
    { name: "description", content: "ユーザーの公開トミカコレクション" },
  ];
}

export default function PublicCollectionPage() {
  const { publicId } = useParams();
  const [viewMode, setViewMode] = useState<"owned" | "missing">("owned");

  // 公開コレクション取得
  const collectionQuery = useQuery(
    trpc.collections.getPublicCollection.queryOptions({
      publicId: publicId!,
    })
  );

  // トミカマスターデータ取得
  const tomicasQuery = useQuery(
    trpc.tomicas.getAll.queryOptions({
      isCurrent: true,
    })
  );

  // 保有トミカのセット
  const ownedSet = useMemo(() => {
    return new Set(collectionQuery.data?.owned ?? []);
  }, [collectionQuery.data?.owned]);

  // 保有トミカリスト
  const ownedTomicas = useMemo(() => {
    if (!(tomicasQuery.data && collectionQuery.data)) return [];
    return tomicasQuery.data.filter((t) => ownedSet.has(t.id));
  }, [tomicasQuery.data, ownedSet, collectionQuery.data]);

  // 未保有トミカリスト
  const missingTomicas = useMemo(() => {
    if (!(tomicasQuery.data && collectionQuery.data)) return [];
    return tomicasQuery.data.filter((t) => !ownedSet.has(t.id));
  }, [tomicasQuery.data, ownedSet, collectionQuery.data]);

  // 表示用トミカリスト
  const displayTomicas = useMemo(() => {
    return viewMode === "owned" ? ownedTomicas : missingTomicas;
  }, [viewMode, ownedTomicas, missingTomicas]);

  if (collectionQuery.isLoading || tomicasQuery.isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="animate-pulse">
          <div className="mb-4 h-8 w-1/4 rounded bg-gray-200" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
            {[...Array(12)].map((_, i) => (
              <div className="h-32 rounded bg-gray-200" key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (collectionQuery.error || !collectionQuery.data) {
    return (
      <div className="container mx-auto p-4">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>コレクションが見つかりません</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              このコレクションは存在しないか、公開されていません。
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tomicasQuery.data) return null;

  const totalCurrent = tomicasQuery.data?.length || 0;
  const ownershipRate =
    totalCurrent > 0
      ? Math.round((collectionQuery.data.ownedCount / totalCurrent) * 100)
      : 0;
  const missingCount = totalCurrent - collectionQuery.data.ownedCount;

  return (
    <div className="container mx-auto max-w-7xl p-4">
      {/* ヘッダー */}
      <div className="mb-6">
        <h1 className="mb-2 font-bold text-3xl">公開コレクション</h1>
        <div className="mb-4 flex items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-1">
            <Package className="h-4 w-4" />
            {collectionQuery.data.ownedCount} / {totalCurrent} 台
          </span>
          <span>保有率: {ownershipRate}%</span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(collectionQuery.data.updatedAt).toLocaleDateString()}更新
          </span>
        </div>

        {/* 表示切り替えボタン */}
        <div className="flex gap-2">
          <Button
            className="flex items-center gap-2"
            onClick={() => setViewMode("owned")}
            size="sm"
            variant={viewMode === "owned" ? "default" : "outline"}
          >
            <Eye className="h-4 w-4" />
            持っているもの ({collectionQuery.data.ownedCount})
          </Button>
          <Button
            className="flex items-center gap-2"
            onClick={() => setViewMode("missing")}
            size="sm"
            variant={viewMode === "missing" ? "default" : "outline"}
          >
            <EyeOff className="h-4 w-4" />
            持っていないもの ({missingCount})
          </Button>
        </div>
      </div>

      {/* 統計情報 */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">保有台数</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>保有中</span>
                <span className="font-medium text-green-600">
                  {collectionQuery.data.ownedCount}台
                </span>
              </div>
              <div className="flex justify-between">
                <span>未保有</span>
                <span className="font-medium text-amber-600">
                  {missingCount}台
                </span>
              </div>
              <div className="flex justify-between">
                <span>全体</span>
                <span className="font-medium">{totalCurrent}台</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">コレクション進捗</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="mb-1 flex justify-between">
                <span>全体</span>
                <span className="font-medium">{ownershipRate}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-primary transition-all"
                  style={{ width: `${ownershipRate}%` }}
                />
              </div>
              <p className="mt-2 text-muted-foreground text-xs">
                {collectionQuery.data.ownedCount}台保有 / {totalCurrent}台中
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* トミカリスト */}
      <Card>
        <CardHeader>
          <CardTitle>
            {viewMode === "owned" ? "保有トミカ一覧" : "まだ持っていないトミカ"}
            <span className="ml-2 text-muted-foreground text-sm">
              ({displayTomicas.length}台)
            </span>
          </CardTitle>
          {viewMode === "missing" && (
            <p className="mt-2 text-muted-foreground text-sm">
              🎁 プレゼントや購入の参考にご活用ください
            </p>
          )}
        </CardHeader>
        <CardContent>
          {displayTomicas.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
              {displayTomicas.map((tomica) => (
                <div
                  className={`rounded-lg border p-3 ${
                    viewMode === "missing"
                      ? "border-amber-300 border-dashed bg-amber-50 dark:bg-amber-950/20"
                      : "border-green-200 bg-green-50 dark:bg-green-950/20"
                  }`}
                  key={tomica.id}
                >
                  <div className="mb-1 text-muted-foreground text-xs">
                    No.{tomica.number}
                  </div>
                  <div className="mb-2 line-clamp-2 font-medium text-sm">
                    {tomica.name}
                  </div>
                  {viewMode === "missing" && (
                    <div className="text-center">
                      <span className="text-amber-600 text-xs dark:text-amber-400">
                        未保有
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              {viewMode === "owned"
                ? "保有しているトミカがありません"
                : "すべてのトミカを保有しています！"}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
