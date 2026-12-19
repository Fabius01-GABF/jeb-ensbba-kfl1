import type { Metadata } from "next";
import React from "react";
import { Calendar, MessageCircle, ShieldCheck, Trophy } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pré-JEB — Tournoi de football inter-promotions",
  description:
    "Compétition de football inter-promotions organisée en amont de la JEB 2027 à Dassa-Zoumè.",
};

export default function PreJebFootballPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb
          items={[{ label: "Programme", href: "/programme" }, { label: "Pré-JEB Football" }]}
        />
        <Badge variant="amber">Pré-JEB · En amont des 5–6 février 2027</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Tournoi de football inter-promotions
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Avant les deux grands jours de la JEB, les promotions de l&apos;ENSBBA s&apos;affrontent
          sur le terrain pour lancer la dynamique collective dans un esprit de fair-play.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card accentColor="var(--jeb-amber-400)" className="space-y-2.5">
          <Calendar className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Calendrier &amp; matchs</h2>
          <Badge variant="neutral">Annoncé prochainement</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Les dates des rencontres et les poules seront publiées dès validation par la commission
            Sport.
          </p>
        </Card>

        <Card accentColor="var(--jeb-green-700)" className="space-y-2.5">
          <ShieldCheck className="h-5 w-5 text-[var(--secondary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Règlement &amp; fair-play</h2>
          <Badge variant="neutral">À confirmer</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Fair-play obligatoire et respect strict des consignes de sécurité et de la commission
            Sport.
          </p>
        </Card>

        <Card accentColor="var(--jeb-blue-700)" className="space-y-2.5">
          <Trophy className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Inscrire une promotion</h2>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Tu représentes une promotion et veux obtenir les modalités ? Contacte la commission
            Sport sur WhatsApp.
          </p>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour, je souhaite des informations sur le tournoi de football Pré-JEB.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Écrire sur WhatsApp
          </ButtonLink>
        </Card>
      </div>
    </section>
  );
}
