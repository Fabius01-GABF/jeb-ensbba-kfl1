"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import type { OrderLineSummary } from "@/lib/orders/order-service";
import { SITE_CONFIG } from "@/lib/site";

interface PaymentStatusClientProps {
  reference: string;
  initialStatus: string;
  totalFcfa: number;
  expiresAt: string;
  items: OrderLineSummary[];
  whatsappUrl: string;
}

export function PaymentStatusClient({
  reference,
  initialStatus,
  totalFcfa,
  expiresAt,
  items,
  whatsappUrl,
}: PaymentStatusClientProps) {
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    if (status !== "pending") return;

    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(reference)}`);
        if (!res.ok) return;
        const json = (await res.json()) as { ok?: boolean; data?: { status?: string } };
        if (json.ok && json.data?.status && json.data.status !== status) {
          setStatus(json.data.status);
        }
      } catch {
        // Ignorer erreur réseau ponctuelle pendant le polling
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [reference, status]);

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              Référence commande
            </p>
            <p className="font-mono text-2xl font-extrabold text-[var(--primary)]">{reference}</p>
          </div>
          <Badge variant={status === "paid" ? "green" : status === "pending" ? "amber" : "neutral"}>
            {status === "paid"
              ? "Payée"
              : status === "pending"
                ? "En attente de confirmation WhatsApp"
                : status}
          </Badge>
        </div>

        <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)] py-2 text-sm">
          {items.map((item, idx) => (
            <li key={`${item.productSku}-${idx}`} className="flex justify-between py-2">
              <span>
                {item.productName}
                {item.size !== "Standard" ? ` (Taille ${item.size})` : ""} × {item.qty}
              </span>
              <span className="font-bold">{formatFcfa(item.unitPriceFcfa * item.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between">
          <span className="font-bold">Total indicatif</span>
          <span
            className="text-2xl font-extrabold text-[var(--primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {formatFcfa(totalFcfa)}
          </span>
        </div>
      </Card>

      {status === "paid" ? (
        <Card className="space-y-4 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
          <div className="flex items-center gap-2 font-extrabold text-[var(--jeb-green-700)]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>Paiement confirmé !</span>
          </div>
          <p className="text-sm text-[var(--jeb-ink-900)]">
            Ta commande est validée par le BSFE. Tu peux consulter ta confirmation ci-dessous.
          </p>
          <ButtonLink
            href={`/commande/${encodeURIComponent(reference)}`}
            variant="primary"
            size="lg"
          >
            Voir ma confirmation
          </ButtonLink>
        </Card>
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <h2>Finaliser ta commande sur WhatsApp</h2>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Aucun paiement direct n&apos;est effectué depuis le site web : clique ci-dessous pour
            envoyer ta commande pré-remplie vers le numéro WhatsApp officiel du BSFE et recevoir les
            modalités de règlement. Cette réservation reste active 24 h (jusqu&apos;au{" "}
            {new Date(expiresAt).toLocaleString("fr-FR", { timeZone: "Africa/Porto-Novo" })}).
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={whatsappUrl} variant="whatsapp" size="lg" external>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Envoyer sur WhatsApp ({SITE_CONFIG.whatsappPrimaryDisplay})
            </ButtonLink>
            <ButtonLink
              href={buildWhatsAppUrl(
                SITE_CONFIG.whatsappSecondary,
                `Bonjour, je souhaite confirmer ma commande ${reference} (${formatFcfa(totalFcfa)}).`,
              )}
              variant="secondary"
              size="lg"
              external
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Numéro secondaire ({SITE_CONFIG.whatsappSecondaryDisplay})
            </ButtonLink>
          </div>
        </Card>
      )}
    </div>
  );
}
