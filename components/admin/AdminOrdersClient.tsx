"use client";

import React, { useMemo, useState } from "react";
import { Check, Download, MessageCircle, Search, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatFcfa } from "@/lib/format/fcfa";
import type { StoredOrderRecord } from "@/lib/orders/manual-store";

interface AdminOrdersClientProps {
  initialOrders: StoredOrderRecord[];
}

export function AdminOrdersClient({ initialOrders }: AdminOrdersClientProps) {
  const [orders, setOrders] = useState<StoredOrderRecord[]>(initialOrders);
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [busyRef, setBusyRef] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.reference.toLowerCase().includes(q) ||
        o.buyerName.toLowerCase().includes(q) ||
        o.buyerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, query]);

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
      setFeedback(`Commande ${reference} marquée payée et billets QR émis.`);
    } catch {
      setFeedback("Erreur réseau.");
    } finally {
      setBusyRef(null);
    }
  }

  async function handleCancel(reference: string) {
    setBusyRef(reference);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(reference)}/cancel`, {
        method: "POST",
      });
      const json = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setFeedback(json.error?.message ?? "Annulation impossible.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.reference === reference ? { ...o, status: "cancelled" } : o)),
      );
      setFeedback(`Commande ${reference} annulée et stock libéré.`);
    } catch {
      setFeedback("Erreur réseau.");
    } finally {
      setBusyRef(null);
    }
  }

  async function handleResendWhatsApp(reference: string) {
    setBusyRef(reference);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(reference)}/resend`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { whatsappUrl?: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data?.whatsappUrl) {
        setFeedback(json.error?.message ?? "Impossible de préparer le message.");
        return;
      }
      window.open(json.data.whatsappUrl, "_blank", "noopener,noreferrer");
      setFeedback(`Lien WhatsApp généré pour ${reference}.`);
    } catch {
      setFeedback("Erreur réseau.");
    } finally {
      setBusyRef(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1
          className="font-extrabold"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
        >
          Commandes ({visibleOrders.length})
        </h1>

        <div className="flex flex-wrap gap-2">
          <ButtonLink
            href={`/api/admin/orders/export?type=orders&status=${encodeURIComponent(filter)}`}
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

      <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Rechercher par référence, nom ou téléphone"
            placeholder="Réf, nom ou téléphone…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] pr-3 pl-9 text-sm"
          />
        </div>

        <div
          className="flex flex-wrap gap-2 sm:col-span-7"
          role="group"
          aria-label="Filtrer par statut"
        >
          {[
            { id: "all", label: "Toutes" },
            { id: "pending", label: "En attente" },
            { id: "paid", label: "Payées" },
            { id: "cancelled", label: "Annulées" },
            { id: "expired", label: "Expirées" },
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
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--jeb-ice-50)] text-xs text-[var(--text-muted)] uppercase">
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Acheteur</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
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
                  <td className="px-4 py-3 text-xs">
                    {order.items.map((item, idx) => (
                      <div key={`${item.productSku}-${idx}`}>
                        {item.productName}
                        {item.size !== "Standard" ? ` (${item.size})` : ""} × {item.qty}
                      </div>
                    ))}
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
                    <div className="flex justify-end gap-1.5">
                      {order.status === "pending" && (
                        <>
                          <Button
                            variant="primary"
                            loading={busyRef === order.reference}
                            onClick={() => void handleMarkPaid(order.reference)}
                            className="!min-h-[36px] !px-3 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Marquer payé
                          </Button>
                          <Button
                            variant="ghost"
                            disabled={busyRef === order.reference}
                            onClick={() => void handleCancel(order.reference)}
                            className="!min-h-[36px] !px-2.5 text-xs text-[var(--danger)]"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Annuler
                          </Button>
                        </>
                      )}
                      {order.status === "paid" && (
                        <Button
                          variant="whatsapp"
                          disabled={busyRef === order.reference}
                          onClick={() => void handleResendWhatsApp(order.reference)}
                          className="!min-h-[36px] !px-3 text-xs"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Renvoyer billet
                        </Button>
                      )}
                    </div>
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
