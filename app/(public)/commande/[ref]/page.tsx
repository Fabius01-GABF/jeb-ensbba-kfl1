import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { TicketCardsClient } from "@/components/tickets/TicketCardsClient";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatFcfa } from "@/lib/format/fcfa";
import { isValidOrderReference } from "@/lib/format/reference";
import { buildMultiItemWhatsAppUrl, getOrderByReference } from "@/lib/orders/order-service";
import { SITE_CONFIG } from "@/lib/site";
import { getTicketsByOrderReference } from "@/lib/tickets/ticket-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmation & billets",
  robots: { index: false, follow: false },
};

export default async function CommandePage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const normalizedRef = ref.trim().toUpperCase();
  if (!isValidOrderReference(normalizedRef)) {
    notFound();
  }

  const order = await getOrderByReference(normalizedRef);
  const tickets = order?.status === "paid" ? await getTicketsByOrderReference(normalizedRef) : [];

  return (
    <section className="container-jeb max-w-4xl space-y-8 py-8 sm:py-12">
      <div className="space-y-2">
        <Breadcrumb
          items={[
            { label: "Billetterie", href: "/billetterie" },
            { label: `Commande ${normalizedRef}` },
          ]}
        />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Commande {normalizedRef}
        </h1>
      </div>

      {!order ? (
        <Card className="space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            Aucune commande trouvée pour cette référence. En cas de besoin, écris au BSFE sur
            WhatsApp ({SITE_CONFIG.whatsappPrimaryDisplay}).
          </p>
          <ButtonLink href="/billetterie" variant="primary" size="md">
            Retour à la billetterie
          </ButtonLink>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">Acheteur : {order.buyerName}</span>
              <Badge variant={order.status === "paid" ? "green" : "amber"}>
                {order.status === "paid" ? "Payée · Billets émis" : order.status}
              </Badge>
            </div>

            <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)] text-sm">
              {order.items.map((item, idx) => (
                <li key={`${item.productSku}-${idx}`} className="flex justify-between py-2.5">
                  <span>
                    {item.productName}
                    {item.size !== "Standard" ? ` (${item.size})` : ""} × {item.qty}
                  </span>
                  <span className="font-bold">{formatFcfa(item.unitPriceFcfa * item.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between">
              <span className="font-bold">Total</span>
              <span className="text-xl font-extrabold text-[var(--primary)]">
                {formatFcfa(order.totalFcfa)}
              </span>
            </div>

            {order.status === "paid" ? (
              <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--jeb-green-100)] p-3.5 text-sm font-bold text-[var(--jeb-green-700)]">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Merci ! Voici ton billet. Garde-le précieusement.</span>
              </div>
            ) : (
              <div className="space-y-3 rounded-[var(--radius-md)] bg-[var(--jeb-ice-50)] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--primary)]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>En attente de confirmation WhatsApp</span>
                </div>
                <ButtonLink
                  href={buildMultiItemWhatsAppUrl(order)}
                  variant="whatsapp"
                  size="md"
                  external
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Finaliser sur WhatsApp
                </ButtonLink>
              </div>
            )}
          </Card>

          {order.status === "paid" && tickets.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-[length:var(--text-xl)] font-extrabold">
                Tes billets QR ({tickets.length})
              </h2>
              <TicketCardsClient tickets={tickets} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
