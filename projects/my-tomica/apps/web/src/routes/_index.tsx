import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Car,
  Package,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Link } from "react-router";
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
import type { Route } from "./+types/_index";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "トミカ帳 - あなたのトミカコレクションを記録しよう" },
    {
      name: "description",
      content:
        "トミカ帳でコレクションを簡単管理。保有状況を記録し、コレクションを公開してシェアしよう。",
    },
  ];
}

export default function Home() {
  const { data: session } = authClient.useSession();
  const healthCheck = useQuery(trpc.healthCheck.queryOptions());

  return (
    <div className="min-h-screen">
      {/* ヒーローセクション */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-transparent to-transparent pt-16 pb-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 font-medium text-sm">
              <Sparkles className="h-4 w-4" />
              <span>トミカ帳</span>
            </div>
            <h1 className="mb-6 font-bold text-4xl tracking-tight sm:text-5xl md:text-6xl">
              あなたの
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                トミカ
              </span>
              を
              <br />
              記録する場所
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
              「トミカ帳」は、あなたのトミカコレクションを
              <br />
              簡単に記録・管理できるWebサービスです。
            </p>
            <div className="flex justify-center gap-4">
              {session?.user ? (
                <Button asChild size="lg">
                  <Link to="/collection">
                    <Package className="mr-2 h-5 w-5" />
                    マイコレクション
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link to="/login">
                      はじめる
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to="/login">ログイン</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 機能紹介 */}
      <section className="py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 font-bold text-3xl">主な機能</h2>
            <p className="text-muted-foreground">
              トミカ帳でコレクションをもっと楽しく
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-2 transition-all hover:border-primary/50">
              <CardHeader>
                <Car className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>コレクション管理</CardTitle>
                <CardDescription>
                  トミカの保有状況をワンタップで記録。
                  番号が変わっても永続IDで安心管理。
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-2 transition-all hover:border-primary/50">
              <CardHeader>
                <TrendingUp className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>統計・分析</CardTitle>
                <CardDescription>
                  保有率の自動計算。 コレクションの成長を可視化。
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-2 transition-all hover:border-primary/50">
              <CardHeader>
                <Users className="mb-2 h-10 w-10 text-primary" />
                <CardTitle>コレクション公開</CardTitle>
                <CardDescription>
                  あなたのコレクションを公開してシェア。
                  他のコレクターと交流しよう。
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* 特徴 */}
      <section className="border-t py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="mb-6 font-bold text-2xl">効率的なデータ管理</h3>
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <div className="mt-0.5 h-6 w-6 rounded-full bg-primary/10 p-1">
                    <div className="h-full w-full rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="font-medium">ビットマップによる高速処理</p>
                    <p className="text-muted-foreground text-sm">
                      20,000台まで対応可能な効率的なデータ構造
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="mt-0.5 h-6 w-6 rounded-full bg-primary/10 p-1">
                    <div className="h-full w-full rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="font-medium">永続的なID管理</p>
                    <p className="text-muted-foreground text-sm">
                      番号が変わっても同じトミカを追跡可能
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="mt-0.5 h-6 w-6 rounded-full bg-primary/10 p-1">
                    <div className="h-full w-full rounded-full bg-primary" />
                  </div>
                  <div>
                    <p className="font-medium">無料で利用可能</p>
                    <p className="text-muted-foreground text-sm">
                      Cloudflareの無料枠で運用、ずっと無料
                    </p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="flex items-center">
              <Card className="w-full">
                <CardHeader className="text-center">
                  <CardTitle className="font-bold text-5xl text-primary">
                    {healthCheck.data ? "稼働中" : "起動中..."}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    サービスステータス
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="font-bold text-2xl">20,000+</p>
                      <p className="text-muted-foreground text-sm">
                        対応可能台数
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-2xl">{"<100ms"}</p>
                      <p className="text-muted-foreground text-sm">
                        レスポンス
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
            <CardContent className="py-12 text-center">
              <h2 className="mb-4 font-bold text-3xl">
                今すぐコレクションを始めよう
              </h2>
              <p className="mb-8 text-muted-foreground">
                無料でアカウントを作成して、トミカ帳を始めましょう
              </p>
              {session?.user ? (
                <Button asChild size="lg">
                  <Link to="/collection">
                    <Package className="mr-2 h-5 w-5" />
                    マイコレクションへ
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg">
                  <Link to="/login">
                    無料でアカウント作成
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
