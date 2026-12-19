import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAdminDashboardStats } from "@/lib/admin/admin-service";
import { formatFcfa } from "@/lib/format/fcfa";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Tableau de bord",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const admin = await requireAdminSession(["owner", "staff", "scanner"]);
  if (!admin) {
    redirect("/admin/login");
  }
  if (admin.role === "scanner") {
    redirect("/admin/scan");
  }

  const stats = await getAdminDashboardStats();

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1
            className="font-extrabold"
            style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
          >
            Tableau de bord BSFE
          </h1>
          <div className="flex flex-wrap gap-2">
            <ButtonLink
              href="/api/admin/orders/export?type=orders"
              variant="secondary"
              size="md"
              className="!min-h-[40px] !px-3.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV Commandes
            </ButtonLink>
            <ButtonLink
              href="/api/admin/orders/export?type=tshirts"
              variant="secondary"
              size="md"
              className="!min-h-[40px] !px-3.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV Tee-shirts
            </ButtonLink>
            <ButtonLink
              href="/api/admin/orders/export?type=attendance"
              variant="secondary"
              size="md"
              className="!min-h-[40px] !px-3.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV Émargement
            </ButtonLink>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card accentColor="var(--jeb-green-700)">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase">CA encaissé</p>
            <p
              className="mt-1 text-2xl font-extrabold text-[var(--jeb-green-700)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatFcfa(stats.totalRevenueFcfa)}
            </p>
          </Card>
          <Card accentColor="var(--primary)">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Commandes (payées / attente)
            </p>
            <p
              className="mt-1 text-2xl font-extrabold text-[var(--primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {stats.paidOrdersCount} / {stats.pendingOrdersCount}
            </p>
          </Card>
          <Card accentColor="var(--jeb-amber-400)">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Billets émis</p>
            <p
              className="mt-1 text-2xl font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {stats.ticketsIssuedCount}
            </p>
          </Card>
          <Card accentColor="var(--jeb-red-600)">
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Affiches J&apos;y serai
            </p>
            <p
              className="mt-1 text-2xl font-extrabold text-[var(--jeb-red-600)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {stats.jysTotal}
            </p>
          </Card>
        </div>

        {/* Tee-shirts par taille + Stats J'y serai */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Tee-shirts commandés par taille</h2>
            <div className="grid grid-cols-5 gap-2 text-center">
              {Object.entries(stats.tshirtsBySize).map(([size, counts]) => (
                <div
                  key={size}
                  className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-2.5"
                >
                  <p className="text-sm font-extrabold">{size}</p>
                  <p className="text-lg font-extrabold text-[var(--primary)]">{counts.paid}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">+{counts.pending} att.</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold">Affiches « J&apos;y serai » par gabarit</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {Object.entries(stats.jysByTemplate).map(([tpl, count]) => (
                <div
                  key={tpl}
                  className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-3 text-center"
                >
                  <p className="text-xs font-bold text-[var(--text-muted)] uppercase">{tpl}</p>
                  <p className="text-xl font-extrabold text-[var(--primary)]">{count}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Ventes par jour */}
        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Ventes confirmées par jour</h2>
          {stats.salesByDay.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Aucune vente confirmée pour l&apos;instant.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)] text-sm">
              {stats.salesByDay.map((d) => (
                <div key={d.date} className="flex items-center justify-between py-2">
                  <span className="font-mono font-bold">{d.date}</span>
                  <span>{d.count} commande(s)</span>
                  <span className="font-bold text-[var(--jeb-green-700)]">
                    {formatFcfa(d.totalFcfa)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Journal d'audit récent */}
        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Dernières actions admin</h2>
          {stats.recentAudit.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">Aucune action journalisée.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-xs">
              {stats.recentAudit.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span>
                    <Badge variant="neutral">{entry.action}</Badge>{" "}
                    <strong className="ml-1">{entry.entity}</strong> ({entry.entityId})
                  </span>
                  <span className="text-[var(--text-muted)]">{entry.at.slice(0, 16)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AdminShell>
  );
}
