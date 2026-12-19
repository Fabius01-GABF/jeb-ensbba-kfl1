import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { PaymentStatusClient } from "@/components/tickets/PaymentStatusClient";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isValidOrderReference } from "@/lib/format/reference";
import { buildMultiItemWhatsAppUrl, getOrderByReference } from "@/lib/orders/order-service";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmation WhatsApp de la commande",
  robots: { index: false, follow: false },
};

export default async function PaiementPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const normalizedRef = ref.trim().toUpperCase();
  if (!isValidOrderReference(normalizedRef)) {
    notFound();
  }

  const order = await getOrderByReference(normalizedRef);

  return (
    <section className="container-jeb max-w-3xl space-y-8 py-8 sm:py-12">
      <div className="space-y-2">
        <Breadcrumb
          items={[{ label: "Billetterie", href: "/billetterie" }, { label: normalizedRef }]}
        />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Finaliser ta commande
        </h1>
      </div>

      {order ? (
        <PaymentStatusClient
          reference={order.reference}
          initialStatus={order.status}
          totalFcfa={order.totalFcfa}
          expiresAt={order.expiresAt}
          items={order.items}
          whatsappUrl={buildMultiItemWhatsAppUrl(order)}
        />
      ) : (
        <Card className="space-y-4">
          <p className="font-bold">Commande {normalizedRef}</p>
          <p className="text-sm text-[var(--text-muted)]">
            Si tu viens de passer cette commande, clique ci-dessous pour envoyer directement ta
            référence sur WhatsApp au BSFE.
          </p>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              `Bonjour l'équipe JEB 2027, je souhaite confirmer ma commande ${normalizedRef}.`,
            )}
            variant="whatsapp"
            size="lg"
            external
          >
            Confirmer sur WhatsApp
          </ButtonLink>
        </Card>
      )}
    </section>
  );
}
