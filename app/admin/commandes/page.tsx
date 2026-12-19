import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { listOrdersForAdmin } from "@/lib/orders/manual-store";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Commandes",
  robots: { index: false, follow: false },
};

export default async function AdminCommandesPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const orders = await listOrdersForAdmin("all");

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <AdminOrdersClient initialOrders={orders} />
    </AdminShell>
  );
}
