import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminContentClient } from "@/components/admin/AdminContentClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Contenus",
  robots: { index: false, follow: false },
};

export default async function AdminContenusPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = getSupabaseAdmin();
  let programItems: Array<{ id: string; title: string; type: string | null; published: boolean }> =
    [];
  let faqItems: Array<{
    id: number;
    question: string;
    category: string | null;
    published: boolean;
  }> = [];
  let partners: Array<{ id: string; name: string; tier: string | null; published: boolean }> = [];

  if (supabase) {
    const [pRes, fRes, partRes] = await Promise.all([
      supabase.from("program_items").select("id, title, type, published, sort").order("sort"),
      supabase.from("faq_items").select("id, question, category, published, sort").order("sort"),
      supabase.from("partners").select("id, name, tier, published, sort").order("sort"),
    ]);
    programItems = pRes.data ?? [];
    faqItems = fRes.data ?? [];
    partners = partRes.data ?? [];
  }

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <AdminContentClient
        initialProgram={programItems}
        initialFaq={faqItems}
        initialPartners={partners}
      />
    </AdminShell>
  );
}
