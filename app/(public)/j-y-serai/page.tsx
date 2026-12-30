import type { Metadata } from "next";
import React from "react";
import { ArrowRight, Clock, Ticket } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "J'y serai — Prochainement | JEB 2027",
  description:
    "Le générateur d'affiches personnalisées « J'y serai » de la JEB 2027 sera disponible très prochainement dès publication de l'affiche officielle de référence.",
  openGraph: {
    title: "J'y serai — Prochainement | JEB 2027",
    description: "5 & 6 février 2027 · ENSBBA Dassa-Zoumè. Affiche personnalisée à venir !",
    images: [
      {
        url: "/og?title=J'y+serai+—+Prochainement&subtitle=L'affiche+officielle+de+r%C3%A9f%C3%A9rence+arrive+tr%C3%A8s+bient%C3%B4t+%C2%B7+JEB+2027",
        width: 1200,
        height: 630,
        alt: "J'y serai — JEB 2027 (à venir)",
      },
    ],
  },
};

export default function JySeraiPage() {
  return (
    <section className="container-jeb max-w-3xl space-y-8 py-10 sm:py-16">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "J'y serai" }]} />
        <Badge variant="amber">À venir · Prochainement</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          J&apos;y serai — Prochainement
        </h1>
        <p className="text-[length:var(--text-base)] text-[var(--text-muted)]">
          Le studio de génération d&apos;affiches personnalisées est actuellement en attente de
          l&apos;affiche officielle de référence.
        </p>
      </div>

      <Card className="space-y-5 border-dashed p-6 sm:p-8">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--jeb-amber-100,rgba(245,184,61,0.18))] text-[var(--jeb-amber-700,#9A6700)]">
          <Clock className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2
            className="text-[length:var(--text-2xl)] font-extrabold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Ouverture prévue très bientôt
          </h2>
          <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--text-muted)]">
            Dès que le visuel officiel de référence sera validé par le comité d&apos;organisation, tu
            pourras importer ta photo et télécharger ton affiche « J&apos;y serai » directement
            ici, sans envoi de photo sur serveur.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <ButtonLink href="/billetterie" variant="primary" size="md">
            <Ticket className="h-4 w-4" aria-hidden="true" />
            Prendre mon pass (2 500 F)
          </ButtonLink>
          <ButtonLink href="/programme" variant="secondary" size="md">
            Voir le programme
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/galerie" variant="secondary" size="md">
            Voir les affiches officielles
          </ButtonLink>
        </div>
      </Card>
    </section>
  );
}
