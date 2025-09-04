import { Car } from "lucide-react";
import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-4">
          {/* ロゴとサービス説明 */}
          <div className="md:col-span-2">
            <div className="mb-3 flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" />
              <span className="font-bold text-lg">トミカ帳</span>
            </div>
            <p className="text-muted-foreground text-sm">
              トミカコレクションを簡単に記録・管理できるWebサービスです。
              番号が変わっても安心の永続ID管理で、あなたのコレクションを確実に記録します。
            </p>
          </div>

          {/* リンク集 */}
          <div>
            <h3 className="mb-3 font-semibold">サービス</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/dashboard"
                >
                  ダッシュボード
                </Link>
              </li>
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/collection"
                >
                  コレクション管理
                </Link>
              </li>
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/about"
                >
                  トミカ帳について
                </Link>
              </li>
            </ul>
          </div>

          {/* 法的情報 */}
          <div>
            <h3 className="mb-3 font-semibold">法的情報</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/terms"
                >
                  利用規約
                </Link>
              </li>
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/privacy"
                >
                  プライバシーポリシー
                </Link>
              </li>
              <li>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  to="/disclaimer"
                >
                  免責事項
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 免責事項 */}
        <div className="mt-8 border-t pt-8">
          <div className="space-y-2 text-muted-foreground text-xs">
            <p>
              <strong>免責事項：</strong>
              本サービス「トミカ帳」は、株式会社タカラトミーおよびトミカ®の公式サービスではありません。
              トミカ®は株式会社タカラトミーの登録商標です。
            </p>
            <p>
              本サービスは個人のファンが運営する非公式のコレクション管理ツールです。
              トミカに関する情報の正確性については保証いたしかねます。
              正確な製品情報については、株式会社タカラトミーの公式サイトをご確認ください。
            </p>
            <p>
              本サービスの利用により生じたいかなる損害についても、運営者は責任を負いません。
            </p>
          </div>
        </div>

        {/* コピーライト */}
        <div className="mt-4 border-t pt-4 text-center text-muted-foreground text-sm">
          <p>© 2025 トミカ帳. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
