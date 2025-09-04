import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  Grid,
  List,
  Package,
  Search,
  Share2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc, trpcClient } from "@/utils/trpc";

export function meta() {
  return [
    { title: "マイコレクション | トミカ帳" },
    { name: "description", content: "あなたのトミカコレクションを管理" },
  ];
}

export default function CollectionPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [ownershipFilter, setOwnershipFilter] = useState<
    "all" | "owned" | "missing"
  >("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const queryClient = useQueryClient();

  // コレクション情報取得
  const collectionQuery = useQuery(
    trpc.collections.getMyCollection.queryOptions()
  );

  // トミカマスターデータ取得
  const tomicasQuery = useQuery(
    trpc.tomicas.getAll.queryOptions({
      isCurrent: true,
    })
  );

  // 公開設定の更新
  const updateVisibility = useMutation({
    mutationFn: async (isPublic: boolean) => {
      return await trpcClient.collections.updateVisibility.mutate({ isPublic });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: trpc.collections.getMyCollection.queryOptions().queryKey,
      });
      toast.success("公開設定を更新しました");
    },
    onError: (error) => {
      toast.error(`更新に失敗しました: ${error.message}`);
    },
  });

  // 保有状態トグル
  const toggleOwned = useMutation({
    mutationFn: async (tomicaId: number) => {
      return await trpcClient.collections.toggleOwned.mutate({ tomicaId });
    },
    onMutate: async (tomicaId) => {
      // 楽観的更新のためにクエリをキャンセル
      const queryKey = trpc.collections.getMyCollection.queryOptions().queryKey;
      await queryClient.cancelQueries({ queryKey });

      // 現在のデータをスナップショット
      const previousData = queryClient.getQueryData(queryKey);

      // 楽観的に更新
      queryClient.setQueryData(queryKey, (old: any) => {
        if (!old) return old;
        const owned = new Set(old.owned || []);
        if (owned.has(tomicaId)) {
          owned.delete(tomicaId);
        } else {
          owned.add(tomicaId);
        }
        return {
          ...old,
          owned: Array.from(owned),
          ownedCount: owned.size,
        };
      });

      // ロールバック用のデータを返す
      return { previousData, queryKey };
    },
    onError: (error, tomicaId, context) => {
      // エラー時は前のデータにロールバック
      if (context?.previousData && context?.queryKey) {
        queryClient.setQueryData(context.queryKey, context.previousData);
      }
      console.error("Toggle error:", error);
      toast.error(`更新に失敗しました: ${error.message}`);
    },
    onSuccess: () => {
      toast.success("コレクションを更新しました");
    },
    onSettled: () => {
      // 成功・失敗に関わらず最新データを取得
      const queryKey = trpc.collections.getMyCollection.queryOptions().queryKey;
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // 保有トミカのセット
  const ownedSet = useMemo(() => {
    return new Set(collectionQuery.data?.owned ?? []);
  }, [collectionQuery.data?.owned]);

  // フィルタリングされたトミカリスト
  const filteredTomicas = useMemo(() => {
    if (!tomicasQuery.data) return [];

    let filtered = tomicasQuery.data;

    // 検索フィルター
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.nameKana?.toLowerCase().includes(query) ||
          t.number.toString().includes(query)
      );
    }

    // 保有フィルター
    if (ownershipFilter === "owned") {
      filtered = filtered.filter((t) => ownedSet.has(t.id));
    } else if (ownershipFilter === "missing") {
      filtered = filtered.filter((t) => !ownedSet.has(t.id));
    }

    return filtered;
  }, [tomicasQuery.data, searchQuery, ownershipFilter, ownedSet]);

  const handleToggle = (tomicaId: number) => {
    toggleOwned.mutate(tomicaId);
  };

  const handleCopyPublicUrl = () => {
    if (collectionQuery.data?.publicUrl) {
      const fullUrl = `${window.location.origin}${collectionQuery.data.publicUrl}`;
      navigator.clipboard.writeText(fullUrl);
      toast.success("URLをコピーしました");
    }
  };

  if (!(collectionQuery.data && tomicasQuery.data)) {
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

  const totalCurrent = tomicasQuery.data.length;
  const ownershipRate =
    totalCurrent > 0
      ? Math.round((collectionQuery.data.ownedCount / totalCurrent) * 100)
      : 0;

  return (
    <div className="container mx-auto max-w-7xl p-4">
      {/* ヘッダー */}
      <div className="mb-6">
        <h1 className="mb-2 font-bold text-3xl">マイコレクション</h1>
        <div className="flex items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-1">
            <Package className="h-4 w-4" />
            {collectionQuery.data.ownedCount} / {totalCurrent} 台
          </span>
          <span>保有率: {ownershipRate}%</span>
        </div>
      </div>

      {/* 公開設定 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Share2 className="h-4 w-4" />
              <CardTitle className="text-base">公開設定</CardTitle>
            </div>
            <Switch
              checked={collectionQuery.data?.isPublic}
              onCheckedChange={(checked) => updateVisibility.mutate(checked)}
            />
          </div>
        </CardHeader>
        {collectionQuery.data?.isPublic && collectionQuery.data?.publicUrl && (
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                className="text-sm"
                readOnly
                value={`${window.location.origin}${collectionQuery.data.publicUrl}`}
              />
              <Button onClick={handleCopyPublicUrl} size="sm" variant="outline">
                <Copy className="h-4 w-4" />
              </Button>
              <Button asChild size="sm" variant="outline">
                <a
                  href={collectionQuery.data.publicUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
            <p className="mt-2 text-muted-foreground text-xs">
              このURLを共有すると、他の人があなたのコレクションを閲覧できます
            </p>
          </CardContent>
        )}
      </Card>

      {/* フィルター */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* 検索 */}
            <div className="relative lg:col-span-2">
              <Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 transform text-muted-foreground" />
              <Input
                className="pl-10"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="名前、番号で検索..."
                value={searchQuery}
              />
            </div>

            {/* 表示オプション */}
            <div className="col-span-2 flex items-center gap-4">
              <div className="flex gap-2">
                <Button
                  className="text-xs"
                  onClick={() => setOwnershipFilter("all")}
                  size="sm"
                  variant={ownershipFilter === "all" ? "default" : "outline"}
                >
                  すべて
                </Button>
                <Button
                  className="flex items-center gap-1 text-xs"
                  onClick={() => setOwnershipFilter("owned")}
                  size="sm"
                  variant={ownershipFilter === "owned" ? "default" : "outline"}
                >
                  <Eye className="h-3 w-3" />
                  保有のみ
                </Button>
                <Button
                  className="flex items-center gap-1 text-xs"
                  onClick={() => setOwnershipFilter("missing")}
                  size="sm"
                  variant={
                    ownershipFilter === "missing" ? "default" : "outline"
                  }
                >
                  <EyeOff className="h-3 w-3" />
                  未保有のみ
                </Button>
              </div>
              <div className="flex gap-1">
                <Button
                  onClick={() => setViewMode("grid")}
                  size="sm"
                  variant={viewMode === "grid" ? "default" : "outline"}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => setViewMode("list")}
                  size="sm"
                  variant={viewMode === "list" ? "default" : "outline"}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 検索結果 */}
      <div className="mb-4 text-muted-foreground text-sm">
        {filteredTomicas.length} 件のトミカが見つかりました
      </div>

      {/* トミカリスト */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {filteredTomicas.map((tomica) => {
            const isOwned = ownedSet.has(tomica.id);
            return (
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  isOwned
                    ? "bg-green-50 ring-2 ring-green-500 dark:bg-green-950/20"
                    : "border-amber-300 border-dashed bg-amber-50 dark:bg-amber-950/20"
                }`}
                key={tomica.id}
                onClick={() => handleToggle(tomica.id)}
              >
                <CardHeader className="p-3">
                  <div className="mb-1 text-muted-foreground text-xs">
                    No.{tomica.number}
                  </div>
                  <CardTitle className="line-clamp-2 font-medium text-sm">
                    {tomica.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="flex justify-center">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggle(tomica.id);
                      }}
                      size="sm"
                      variant={isOwned ? "default" : "outline"}
                    >
                      {isOwned ? "保有" : "未保有"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTomicas.map((tomica) => (
            <Card
              className={`cursor-pointer transition-all hover:shadow-md ${
                ownedSet.has(tomica.id) ? "ring-2 ring-primary" : ""
              }`}
              key={tomica.id}
              onClick={() => handleToggle(tomica.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        No.{tomica.number}
                      </span>
                      <span className="font-medium text-sm">{tomica.name}</span>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {tomica.retailPrice && <span>¥{tomica.retailPrice}</span>}
                    </div>
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(tomica.id);
                    }}
                    variant={ownedSet.has(tomica.id) ? "default" : "outline"}
                  >
                    {ownedSet.has(tomica.id) ? "保有中" : "未保有"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
