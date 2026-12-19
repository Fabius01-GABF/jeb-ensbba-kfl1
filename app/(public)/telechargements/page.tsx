import type { Metadata } from "next";
import React from "react";
import { CalendarPlus, Camera, Download, FileText, Ticket } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

export const metadata: Metadata = {
  title: "Téléchargements — JEB 2027",
  description:
    "Calendrier .ics, affiche personnalisée J'y serai, billetterie WhatsApp et informations dossier sponsoring JEB 2027.",
};

export default function TelechargementsPage() {
  return (
    <section className="container-jeb max-w-4xl space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Téléchargements" }]} />
        <Badge variant="neutral">Ressources officielles · JEB 2027</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Téléchargements &amp; ressources
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Retrouve ici les ressources officielles à enregistrer sur ton téléphone pour préparer la
          JEB 2027.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--jeb-mint-100)] text-[var(--secondary)]">
                <CalendarPlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="amber">Calendrier .ICS</Badge>
            </div>
            <h2 className="text-[length:var(--text-lg)] font-bold">
              Ajouter les {SITE_CONFIG.datesLabel} à mon agenda
            </h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Télécharge le fichier d&apos;agenda compatible Google Agenda, Apple Calendrier et
              Outlook.
            </p>
          </div>
          <ButtonLink href="/api/program/ics" variant="primary" size="md">
            <Download className="h-4 w-4" aria-hidden="true" />
            Télécharger le fichier .ics
          </ButtonLink>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--jeb-mint-100)] text-[var(--secondary)]">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="neutral">PNG Haute définition</Badge>
            </div>
            <h2 className="text-[length:var(--text-lg)] font-bold">
              Mon affiche personnalisée « J&apos;y serai »
            </h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Génère ton visuel carré ou story avec ta photo et ta filière directement sur ton
              appareil.
            </p>
          </div>
          <ButtonLink href="/j-y-serai" variant="secondary" size="md">
            Créer et télécharger mon affiche
          </ButtonLink>
        </Card>

        <Card interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--jeb-mint-100)] text-[var(--secondary)]">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="neutral">Commande WhatsApp</Badge>
            </div>
            <h2 className="text-[length:var(--text-lg)] font-bold">
              Pass &amp; tee-shirt JEB 2027
            </h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Sélectionne ton Pack JEB, ton pass ou ton tee-shirt et confirme ta commande
              directement sur WhatsApp avec le BSFE.
            </p>
          </div>
          <ButtonLink href="/billetterie" variant="secondary" size="md">
            Accéder à la billetterie
          </ButtonLink>
        </Card>

        <Card className="flex flex-col justify-between gap-4 border-dashed bg-[var(--bg-subtle)]">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text)]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="neutral">À confirmer</Badge>
            </div>
            <h2 className="text-[length:var(--text-lg)] font-bold">
              Dossier sponsoring &amp; brochure PDF
            </h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Le dossier PDF final sera mis en ligne ici dès validation ; en attendant, demande-le
              directement au BSFE sur WhatsApp.
            </p>
          </div>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour l'équipe JEB 2027, je souhaite recevoir le dossier de sponsoring.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            Demander sur WhatsApp
          </ButtonLink>
        </Card>
      </div>
    </section>
  );
}
