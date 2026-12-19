import type { Metadata } from "next";
import React from "react";
import { Gamepad2, MessageCircle, Music } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Culture & animations",
  description:
    "Prestations culturelles (AEROP, AEMAD) et jeux collectifs du samedi 6 février 2027 à la JEB.",
};

export default function CulturePage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb
          items={[{ label: "Programme", href: "/programme" }, { label: "Culture & Animations" }]}
        />
        <Badge variant="red">Samedi 6 février 2027 · Cohésion &amp; détente</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Culture &amp; animations
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Le samedi, la culture est à l&apos;honneur : l&apos;AEROP (étudiants ressortissants de
          l&apos;Ouémé-Plateau) et l&apos;AEMAD (ressortissants de Mahi-Dassa) montent sur scène,
          rejoints par d&apos;autres associations et des jeux collectifs.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card accentColor="var(--jeb-red-600)" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-bold text-[var(--jeb-red-600)]">
              <Music className="h-5 w-5" aria-hidden="true" />
              Associations culturelles invitées
            </span>
            <Badge variant="neutral">Programmation à affiner</Badge>
          </div>
          <ul className="space-y-2 text-[length:var(--text-sm)]">
            <li>
              <strong>AEROP</strong> — Étudiants ressortissants de l&apos;Ouémé-Plateau
            </li>
            <li>
              <strong>AEMAD</strong> — Étudiants ressortissants de Mahi-Dassa
            </li>
            <li className="text-[var(--text-muted)]">
              Autres associations culturelles et artistes : annoncés prochainement.
            </li>
          </ul>
        </Card>

        <Card accentColor="var(--jeb-blue-700)" className="space-y-3">
          <span className="inline-flex items-center gap-2 font-bold text-[var(--primary)]">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            Jeux &amp; activités récréatives
          </span>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Jeux collectifs animés avec le <strong>Club RFI</strong> et la{" "}
            <strong>Cellule Jeux FEUA</strong>, en parallèle du pique-nique par filière et
            promotion.
          </p>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour, notre association culturelle souhaite participer à la JEB 2027.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Proposer une prestation
          </ButtonLink>
        </Card>
      </div>
    </section>
  );
}
