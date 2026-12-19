import type { Metadata } from "next";
import React from "react";
import { MessageCircle, Ticket } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mes billets",
  description:
    "Retrouve ta commande ou ton billet JEB 2027 grâce à ta référence et nos contacts WhatsApp.",
};

export default function MesBilletsPage() {
  return (
    <section className="container-jeb max-w-2xl space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Mes billets" }]} />
        <Badge variant="neutral">Billets QR complets à venir en V1</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Retrouver ma commande
        </h1>
        <p className="text-[var(--text-base)] text-[var(--text-muted)]">
          Tu as déjà enregistré une commande (référence <code>JEB-27-XXXXX</code>) et tu veux
          vérifier son statut ou obtenir ton pass ? Écris directement au BSFE sur WhatsApp avec ta
          référence.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
          <Ticket className="h-5 w-5" aria-hidden="true" />
          <h2>Vérification rapide par WhatsApp</h2>
        </div>
        <p className="text-[var(--text-muted)] text-[var(--text-sm)]">
          Garde ta référence <code>JEB-27-XXXXX</code> et le numéro de téléphone utilisé lors de la
          précommande.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour l'équipe JEB 2027, je souhaite vérifier le statut de ma commande (référence : JEB-27-).",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Écrire sur WhatsApp
          </ButtonLink>
          <ButtonLink href="/billetterie" variant="secondary" size="md">
            Passer une commande
          </ButtonLink>
        </div>
      </Card>
    </section>
  );
}
