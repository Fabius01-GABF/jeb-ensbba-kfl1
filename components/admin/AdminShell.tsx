"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  QrCode,
  ShoppingCart,
} from "lucide-react";
import { JebLogo } from "@/components/brand/Logos";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface AdminShellProps {
  role: "owner" | "staff" | "scanner";
  email: string | null;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, roles: ["owner", "staff"] },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, roles: ["owner", "staff"] },
  { href: "/admin/produits", label: "Produits & stocks", icon: Package, roles: ["owner", "staff"] },
  { href: "/admin/contenus", label: "Contenus", icon: FileText, roles: ["owner", "staff"] },
  {
    href: "/admin/messages",
    label: "Messages & leads",
    icon: MessageSquare,
    roles: ["owner", "staff"],
  },
  { href: "/admin/audit", label: "Journal d'audit", icon: History, roles: ["owner", "staff"] },
  { href: "/admin/scan", label: "Scan entrée", icon: QrCode, roles: ["owner", "staff", "scanner"] },
] as const;

export function AdminShell({ role, email, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  const visibleNav = ADMIN_NAV.filter((item) => (item.roles as readonly string[]).includes(role));

  return (
    <div className="min-h-dvh bg-[var(--bg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)]">
        <div className="container-jeb flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href={role === "scanner" ? "/admin/scan" : "/admin"}>
              <JebLogo />
            </Link>
            <Badge variant="blue">Admin · {role}</Badge>
          </div>

          <div className="flex items-center gap-3">
            {email && (
              <span className="hidden text-xs font-medium text-[var(--text-muted)] md:inline">
                {email}
              </span>
            )}
            <Link href="/" className="text-xs font-bold text-[var(--primary)] hover:underline">
              Site public
            </Link>
            <Button
              variant="ghost"
              onClick={() => void handleLogout()}
              className="!min-h-[38px] !px-3 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sortir
            </Button>
          </div>
        </div>
      </header>

      <div className="container-jeb grid gap-6 py-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Navigation administration"
            className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-[var(--radius-md)] px-3.5 py-2 text-sm font-bold transition ${
                    active
                      ? "bg-[var(--primary)] text-[var(--jeb-white)] shadow-[var(--shadow-sm)]"
                      : "bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
