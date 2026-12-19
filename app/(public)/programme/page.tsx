import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { EventLiveBanner } from "@/components/sections/EventLiveBanner";
import { ProgramExplorer } from "@/components/sections/ProgramExplorer";
import { Badge } from "@/components/ui/Badge";
import { getHomeContent } from "@/lib/data/public-content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Programme de la JEB 2027 — 5 & 6 février",
  description:
    "Pré-JEB football, Journée scientifique du vendredi 5 février et Cohésion & détente du samedi 6 février à l'ENSBBA Dassa-Zoumè.",
  openGraph: {
    title: "Programme de la JEB 2027 — 5 & 6 février",
    description: "Pré-JEB foot, journée scientifique du vendredi et cohésion/culture du samedi.",
    images: [
      {
        url: "/og?title=Programme+JEB+2027&subtitle=Pr%C3%A9-JEB+foot+%C2%B7+Vendredi+scientifique+%C2%B7+Samedi+coh%C3%A9sion",
        width: 1200,
        height: 630,
        alt: "Programme JEB 2027",
      },
    ],
  },
};

export default async function ProgrammePage() {
  const data = await getHomeContent();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Programme" }]} />
        <Badge variant="blue">5 &amp; 6 février 2027 · ENSBBA Dassa-Zoumè</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Programme de la JEB 2027
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Les horaires précis sont en cours de validation par le comité scientifique et
          d&apos;organisation : aucune heure n&apos;est inventée à l&apos;avance.
        </p>
      </div>

      <EventLiveBanner
        startsAtIso={data.settings.startsAt}
        endsAtIso={data.settings.endsAt}
        days={data.days}
        items={data.programItems}
        compact
      />

      <ProgramExplorer days={data.days} items={data.programItems} />
    </section>
  );
}
