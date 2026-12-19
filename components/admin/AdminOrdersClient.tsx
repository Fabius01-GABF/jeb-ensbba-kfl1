"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatFcfa } from "@/lib/format/fcfa";
import type { StoredOrderRecord } from "@/lib/orders/manual-store";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface AdminOrdersClientProps {
  initialOrders: StoredOrderRecord[];
  adminEmail: string | null;
  role: string;
}

export function AdminOrdersClient({ initialOrders, adminEmail, role }: AdminOrdersClientProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<StoredOrderRecord[]>(initialOrders);
  const [filter, setFilter] = useState<string>("all");
  const [busyRef, setBusyRef] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleOrders = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  async function handleMarkPaid(reference: string) {
    setBusyRef(reference);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(reference)}/mark-paid`, {
        method: "POST",
      });
      const json = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setFeedback(json.error?.message ?? "Erreur lors de la validation.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.reference === reference
            ? { ...o, status: "paid", paidAt: new Date().toISOString() }
            : o,
        ),
      );
      setFeedback(`Commande ${reference} marquée comme payée.`);
    } catch {
      setFeedback("Erreur réseau.");
    } finally {
      setBusyRef(null);
    }
  }

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="blue">Rôle : {role}</Badge>
          <h1
            className="mt-2 font-extrabold"
            style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
          >
            Commandes &amp; précommandes WhatsApp
          </h1>
          {adminEmail && (
            <p className="text-xs text-[var(--text-muted)]">Connecté en tant que {adminEmail}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <ButtonLink
            href={`/api/admin/orders/export?status=${encodeURIComponent(filter)}`}
            variant="secondary"
            size="md"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </ButtonLink>
          <Button variant="ghost" onClick={() => void handleLogout()}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Déconnexion
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {[
          { id: "all", label: "Toutes" },
          { id: "pending", label: "En attente" },
          { id: "paid", label: "Payées" },
          { id: "cancelled", label: "Annulées" },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-bold ${
                active
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <p role="status" className="text-sm font-bold text-[var(--jeb-green-700)]">
          {feedback}
        </p>
      )}

      <Card className="overflow-x-auto p-0 sm:p-0">
        {visibleOrders.length === 0 ? (
          <p className="p-6 text-sm text-[var(--text-muted)]">Aucune commande dans cette vue.</p>
        ) : (
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--jeb-ice-50)] text-xs text-[var(--text-muted)] uppercase">
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Acheteur</th>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {visibleOrders.map((order) => (
                <tr key={order.reference}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">{order.reference}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold">{order.buyerName}</div>
                    <div className="text-xs text-[var(--text-muted)]">{order.buyerPhone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{order.productName}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Qté {order.qty}
                      {order.size && order.size !== "Standard" ? ` · Taille ${order.size}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold">{formatFcfa(order.totalFcfa)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        order.status === "paid"
                          ? "green"
                          : order.status === "pending"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {order.status === "pending" && (
                      <Button
                        variant="primary"
                        loading={busyRef === order.reference}
                        onClick={() => void handleMarkPaid(order.reference)}
                        className="!min-h-[38px] !px-3 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Marquer payé
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
