import { useQuery } from "@tanstack/react-query";
import {
  Grid3x3,
  Package,
  Settings,
  Share2,
  Star,
  TrendingUp,
} from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";

export function meta() {
  return [
    { title: "ダッシュボード | トミカ帳" },
    { name: "description", content: "トミカコレクションの統計とサマリー" },
  ];
}

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();

  // コレクション情報取得
  const collectionQuery = useQuery(
    trpc.collections.getMyCollection.queryOptions()
  );
  // 統計情報取得
  const statsQuery = useQuery(trpc.collections.getStats.queryOptions());
  // トミカマスターデータ統計取得
  const tomicaStatsQuery = useQuery(trpc.tomicas.getStatistics.queryOptions());

  useEffect(() => {
    if (!(session || isPending)) {
      navigate("/login");
    }
  }, [session, isPending]);

  if (
    isPending ||
    !collectionQuery.data ||
    !statsQuery.data ||
    !tomicaStatsQuery.data
  ) {
    return (
      <div className="container mx-auto p-4">
        <div className="animate-pulse">
          <div className="mb-6 h-8 w-1/4 rounded bg-gray-200" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div className="h-32 rounded bg-gray-200" key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const ownershipRate =
    tomicaStatsQuery.data.current > 0
      ? Math.round(
          (collectionQuery.data.ownedCount / tomicaStatsQuery.data.current) *
            100
        )
      : 0;

  return (
    <div className="container mx-auto max-w-7xl p-4">
      <div className="mb-6">
        <h1 className="mb-2 font-bold text-3xl">ダッシュボード</h1>
        <p className="text-muted-foreground">
          こんにちは、{session?.user.name}さん
        </p>
      </div>

      {/* 統計カード */}
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">保有台数</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {collectionQuery.data.ownedCount} 台
            </div>
            <p className="text-muted-foreground text-xs">
              全{tomicaStatsQuery.data.current}台中
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">保有率</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">{ownershipRate}%</div>
            <div className="mt-2 h-2 w-full rounded-full bg-secondary">
              <div
                className="h-2 rounded-full bg-primary transition-all"
                style={{ width: `${ownershipRate}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">欲しいリスト</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {collectionQuery.data.wishList.length} 台
            </div>
            <p className="text-muted-foreground text-xs">未取得のトミカ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-medium text-sm">公開状態</CardTitle>
            <Share2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl">
              {collectionQuery.data.isPublic ? "公開中" : "非公開"}
            </div>
            {collectionQuery.data.publicUrl && (
              <p className="truncate text-muted-foreground text-xs">
                {collectionQuery.data.publicUrl}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* クイックアクション */}
      <div className="mb-6">
        <Card>
          <CardHeader>
            <CardTitle>クイックアクション</CardTitle>
            <CardDescription>よく使う機能へのショートカット</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button asChild className="justify-start">
              <Link to="/collection">
                <Grid3x3 className="mr-2 h-4 w-4" />
                コレクション管理
              </Link>
            </Button>
            <Button asChild className="justify-start" variant="outline">
              <Link to="/settings">
                <Share2 className="mr-2 h-4 w-4" />
                設定
              </Link>
            </Button>
            <Button asChild className="justify-start" variant="outline">
              <Link to="/settings">
                <Settings className="mr-2 h-4 w-4" />
                アカウント設定
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 最後の更新 */}
      {statsQuery.data.lastCalculated && (
        <div className="text-center text-muted-foreground text-sm">
          最終更新:{" "}
          {new Date(statsQuery.data.lastCalculated).toLocaleString("ja-JP")}
        </div>
      )}
    </div>
  );
}
