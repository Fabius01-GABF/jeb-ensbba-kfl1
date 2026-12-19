import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { QrCode } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Scan entrée",
  robots: { index: false, follow: false },
};

export default async function AdminScanPage() {
  const admin = await requireAdminSession(["owner", "staff", "scanner"]);
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-xl font-extrabold">Scan des billets à l&apos;entrée</h1>
          </div>
          <Badge variant="neutral">Phase P6 — Jour J</Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Le module PWA caméra + vérification hors-ligne et synchronisation des scans sera activé en
          phase P6 avant les 5 et 6 février 2027.
        </p>
      </Card>
    </AdminShell>
  );
}
