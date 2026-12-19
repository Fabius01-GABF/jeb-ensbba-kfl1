import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Journal d'audit",
  robots: { index: false, follow: false },
};

export default async function AdminAuditPage() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = getSupabaseAdmin();
  const { data: logs } = supabase
    ? await supabase
        .from("audit_log")
        .select("id, actor, action, entity, entity_id, meta, at")
        .order("at", { ascending: false })
        .limit(100)
    : { data: [] };

  return (
    <AdminShell role={admin.role} email={admin.email}>
      <div className="space-y-6">
        <h1
          className="font-extrabold"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
        >
          Journal d&apos;audit
        </h1>

        <Card className="overflow-x-auto p-0 sm:p-0">
          {!logs || logs.length === 0 ? (
            <p className="p-6 text-sm text-[var(--text-muted)]">Aucune entrée d&apos;audit.</p>
          ) : (
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--jeb-ice-50)] text-[var(--text-muted)] uppercase">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entité</th>
                  <th className="px-4 py-3">Cible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {logs.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-2.5 text-[var(--text-muted)]">
                      {row.at?.slice(0, 19).replace("T", " ")}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="neutral">{row.action}</Badge>
                    </td>
                    <td className="px-4 py-2.5 font-bold">{row.entity}</td>
                    <td className="px-4 py-2.5 font-mono">{row.entity_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </AdminShell>
  );
}
