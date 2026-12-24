import type { Metadata } from "next";
import React from "react";
import { ArrowRight, Calendar, Newspaper, Trophy } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Actualités — JEB 2027",
  description:
    "Toutes les actualités officielles, annonces du comité d'organisation et temps forts de la 1ʳᵉ édition de la JEB à l'ENSBBA Dassa-Zoumè.",
};

export default function ActualitesPage() {
  const items = [
    {
      badge: "Officiel · Dates confirmées",
      title: "1ʳᵉ édition fixée aux 5 & 6 février 2027",
      desc: "La Journée des Étudiants Biotechnologues réunira les cinq filières de l'ENSBBA sur le campus universitaire de Dassa-Zoumè.",
      href: "/programme",
      cta: "Consulter le programme",
      icon: Calendar,
    },
    {
      badge: "Billetterie & Tee-shirt",
      title: "Précommandes ouvertes sur WhatsApp",
      desc: "Choisis ton Pack JEB (pass + tee-shirt officiel), Pass seul ou Tee-shirt seul puis confirme directement avec le BSFE sur WhatsApp.",
      href: "/billetterie",
      cta: "Accéder à la billetterie",
      icon: Newspaper,
    },
    {
      badge: "Marraine · Annonce officielle",
      title: "La Marraine de la 1ʳᵉ édition dévoilée",
      desc: "La Vice-Rectrice chargée des Affaires Académiques parraine la JEB 2027 (panel, historique de l'école, projets par filière et distinctions).",
      href: "/intervenants",
      cta: "Découvrir l'affiche",
      icon: Calendar,
    },
    {
      badge: "En amont · Dates à venir",
      title: "Tournoi Pré-JEB inter-promotions",
      desc: "Le calendrier détaillé des rencontres sportives de préparation sera communiqué ici dès validation par la commission Sport.",
      href: "/pre-jeb-football",
      cta: "Voir le tournoi Pré-JEB",
      icon: Trophy,
    },
  ];

  return (
    <section className="container-jeb max-w-4xl space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Actualités" }]} />
        <Badge variant="neutral">BSFE {SITE_CONFIG.organizer} · Dassa-Zoumè</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Actualités JEB 2027
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Suis les informations officielles validées par le comité d&apos;organisation avant,
          pendant et après les {SITE_CONFIG.datesLabel}.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              interactive
              className="flex h-full flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="amber">{item.badge}</Badge>
                  <Icon className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                </div>
                <h2
                  className="text-[length:var(--text-lg)] font-bold text-[var(--text)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {item.title}
                </h2>
                <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--text-muted)]">
                  {item.desc}
                </p>
              </div>
              <div>
                <ButtonLink href={item.href} variant="secondary" size="md" className="w-full">
                  {item.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
