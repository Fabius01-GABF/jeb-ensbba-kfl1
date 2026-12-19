import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCatalogProducts } from "@/lib/data/catalog";
import { requireAdminSession } from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Produits & stocks",
  robots: { index: false, follow: false },
};

export default async function AdminProduitsPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const products = await getCatalogProducts();

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <AdminProductsClient initialProducts={products} />
    </AdminShell>
  );
}
