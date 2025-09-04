import { useMutation, useQuery } from "@tanstack/react-query";
import { LogOut, Shield, Trash2, User } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { queryClient } from "@/utils/query-client";
import { trpc, trpcClient } from "@/utils/trpc";

export function meta() {
  return [
    { title: "設定 | トミカ帳" },
    { name: "description", content: "アカウント設定" },
  ];
}

export default function SettingsPage() {
  const navigate = useNavigate();

  // ユーザー情報取得
  const userQuery = useQuery(trpc.auth.getUser.queryOptions());

  // コレクション情報取得
  const collectionQuery = useQuery(
    trpc.collections.getMyCollection.queryOptions()
  );

  // ログアウト処理
  const logout = useMutation({
    mutationFn: async () => {
      return await trpcClient.auth.logout.mutate();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate("/");
    },
    onError: (error) => {
      toast.error(`ログアウトに失敗しました: ${error.message}`);
    },
  });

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

  const handleCopyPublicUrl = () => {
    if (collectionQuery.data?.publicUrl) {
      const fullUrl = `${window.location.origin}${collectionQuery.data.publicUrl}`;
      navigator.clipboard.writeText(fullUrl);
      toast.success("URLをコピーしました");
    }
  };

  if (userQuery.isLoading) {
    return (
      <div className="container mx-auto max-w-2xl p-4">
        <div className="animate-pulse">
          <div className="mb-6 h-8 w-1/4 rounded bg-gray-200" />
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div className="h-32 rounded bg-gray-200" key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!userQuery.data) {
    navigate("/login");
    return null;
  }

  return (
    <div className="container mx-auto max-w-2xl p-4">
      <h1 className="mb-6 font-bold text-3xl">設定</h1>

      {/* アカウント情報 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <CardTitle>アカウント情報</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>ユーザーID</Label>
            <Input readOnly value={userQuery.data.id || ""} />
          </div>
          <div>
            <Label>登録日</Label>
            <Input
              readOnly
              value={new Date(userQuery.data.createdAt).toLocaleDateString(
                "ja-JP"
              )}
            />
          </div>
          <p className="text-muted-foreground text-sm">
            ※ プライバシー保護のため、個人情報は保存していません
          </p>
        </CardContent>
      </Card>

      {/* プライバシー設定 */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <CardTitle>プライバシー設定</CardTitle>
          </div>
          <CardDescription>コレクションの公開設定を管理します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="public-collection">コレクションを公開</Label>
              <p className="text-muted-foreground text-sm">
                他のユーザーがあなたのコレクションを閲覧できるようになります
              </p>
            </div>
            <Switch
              checked={collectionQuery.data?.isPublic}
              id="public-collection"
              onCheckedChange={(checked) => updateVisibility.mutate(checked)}
            />
          </div>

          {collectionQuery.data?.isPublic &&
            collectionQuery.data?.publicUrl && (
              <div className="border-t pt-4">
                <Label>公開URL</Label>
                <div className="mt-2 flex items-center gap-2">
                  <Input
                    className="text-sm"
                    readOnly
                    value={`${window.location.origin}${collectionQuery.data.publicUrl}`}
                  />
                  <Button
                    onClick={handleCopyPublicUrl}
                    size="sm"
                    variant="outline"
                  >
                    コピー
                  </Button>
                </div>
              </div>
            )}
        </CardContent>
      </Card>

      {/* アクション */}
      <Card>
        <CardHeader>
          <CardTitle>アカウント操作</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            className="w-full justify-start"
            onClick={() => logout.mutate()}
            variant="outline"
          >
            <LogOut className="mr-2 h-4 w-4" />
            ログアウト
          </Button>

          <Button
            className="w-full justify-start"
            disabled
            variant="destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            アカウントを削除（準備中）
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
