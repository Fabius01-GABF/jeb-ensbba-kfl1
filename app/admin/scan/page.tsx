import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminScanClient } from "@/components/admin/AdminScanClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getDefaultScanDay } from "@/lib/scan/offline-verifier";
import { getScanDashboardSnapshot } from "@/lib/scan/scan-service";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Scan entrée (PWA)",
  robots: { index: false, follow: false },
};

export default async function AdminScanPage() {
  const admin = await requireAdminSession(["owner", "staff", "scanner"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const day = getDefaultScanDay();
  const snapshot = await getScanDashboardSnapshot(day);

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <AdminScanClient
        initialStats={snapshot.stats}
        initialRoster={snapshot.roster}
        initialRecentScans={snapshot.recentScans}
      />
    </AdminShell>
  );
}
