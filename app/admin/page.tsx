import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { JebLogo } from "@/components/brand/Logos";
import { listOrdersForAdmin } from "@/lib/orders/manual-store";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Commandes",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const orders = await listOrdersForAdmin("all");

  return (
    <div className="min-h-dvh bg-[var(--bg)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
        <div className="container-jeb flex h-16 items-center justify-between">
          <Link href="/admin">
            <JebLogo />
          </Link>
          <Link href="/" className="text-sm font-bold text-[var(--primary)] hover:underline">
            Voir le site public →
          </Link>
        </div>
      </header>

      <main className="container-jeb py-8">
        <AdminOrdersClient initialOrders={orders} adminEmail={admin.email} role={admin.role} />
      </main>
    </div>
  );
}
