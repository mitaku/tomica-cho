import { Car, Home, LayoutDashboard, Menu, Package, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router";
import { authClient } from "@/lib/auth-client";
import { ModeToggle } from "./mode-toggle";
import { Button } from "./ui/button";
import UserMenu from "./user-menu";

export default function Header() {
  const { data: session } = authClient.useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const links = session?.user
    ? [
        { to: "/", label: "ホーム", icon: Home },
        { to: "/dashboard", label: "ダッシュボード", icon: LayoutDashboard },
        { to: "/collection", label: "コレクション", icon: Package },
      ]
    : [{ to: "/", label: "ホーム", icon: Home }];

  return (
    <header className="sticky top-0 z-50 w-full border-border/40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            {/* ロゴ */}
            <Link
              className="flex items-center gap-3 font-bold text-xl transition-opacity hover:opacity-80"
              to="/"
            >
              <div className="rounded-lg bg-primary/10 p-2">
                <Car className="h-6 w-6 text-primary" />
              </div>
              <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                トミカ帳
              </span>
            </Link>

            {/* デスクトップナビゲーション */}
            <nav className="hidden gap-2 md:flex">
              {links.map(({ to, label, icon: Icon }) => {
                return (
                  <NavLink
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-sm transition-all duration-200 hover:bg-muted/80 ${
                        isActive
                          ? "border border-primary/20 bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`
                    }
                    end
                    key={to}
                    to={to}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* 右側のアクション */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 md:flex">
              <ModeToggle />
              <UserMenu />
            </div>

            {/* モバイルメニューボタン */}
            <Button
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              size="sm"
              variant="ghost"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* モバイルメニュー */}
        {isMobileMenuOpen && (
          <div className="border-border/40 border-t bg-background/95 backdrop-blur md:hidden">
            <nav className="flex flex-col gap-1 p-4">
              {links.map(({ to, label, icon: Icon }) => {
                return (
                  <NavLink
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-sm transition-all duration-200 ${
                        isActive
                          ? "border border-primary/20 bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                      }`
                    }
                    end
                    key={to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    to={to}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                  </NavLink>
                );
              })}
              <div className="mt-4 flex items-center justify-between border-border/40 border-t pt-4">
                <ModeToggle />
                <UserMenu />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
