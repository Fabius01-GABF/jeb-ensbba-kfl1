import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Messages & leads",
  robots: { index: false, follow: false },
};

export default async function AdminMessagesPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = getSupabaseAdmin();
  let messages: Array<{
    id: string;
    name: string | null;
    contact: string | null;
    subject: string | null;
    message: string | null;
    handled: boolean;
    created_at: string;
  }> = [];
  let partnerLeads: Array<{
    id: string;
    org: string | null;
    person: string | null;
    phone: string | null;
    email: string | null;
    support_type: string | null;
    message: string | null;
    handled: boolean;
    created_at: string;
  }> = [];

  if (supabase) {
    const [mRes, lRes] = await Promise.all([
      supabase
        .from("contact_messages")
        .select("id, name, contact, subject, message, handled, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("partner_leads")
        .select("id, org, person, phone, email, support_type, message, handled, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    messages = mRes.data ?? [];
    partnerLeads = lRes.data ?? [];
  }

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <AdminMessagesClient initialMessages={messages} initialLeads={partnerLeads} />
    </AdminShell>
  );
}
