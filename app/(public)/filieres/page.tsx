import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getHomeContent } from "@/lib/data/public-content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Les 5 filières de l'ENSBBA",
  description: "Découvre les cinq filières réunies autour de la JEB 2027 : BM, BP, GBA, GBB et DN.",
  openGraph: {
    title: "Les 5 filières de l'ENSBBA — JEB 2027",
    description: "BM, BP, GBA, GBB et DN réunies pour la science et l'excellence.",
    images: [
      {
        url: "/og?title=Cinq+fili%C3%A8res%2C+une+m%C3%AAme+famille&subtitle=BM+%C2%B7+BP+%C2%B7+GBA+%C2%B7+GBB+%C2%B7+DN+%C2%B7+ENSBBA",
        width: 1200,
        height: 630,
        alt: "Filières ENSBBA — JEB 2027",
      },
    ],
  },
};

export default async function FilieresPage() {
  const data = await getHomeContent();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Filières" }]} />
        <Badge variant="neutral">Descriptions à confirmer par les responsables</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Cinq filières, une même famille
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Le vendredi, chaque filière vulgarise ses savoir-faire face aux autres ; le samedi, toutes
          se retrouvent pour le pique-nique, les jeux et les compétitions inter-filières.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.filieres.map((filiere) => (
          <Card key={filiere.code} interactive accentColor={filiere.accent} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex rounded-[var(--radius-md)] px-3.5 py-1.5 text-xl font-extrabold"
                style={{
                  backgroundColor: filiere.accent,
                  color: filiere.useDarkText ? "#0E1330" : "#FFFFFF",
                  fontFamily: "var(--font-display)",
                }}
              >
                {filiere.code}
              </span>
              <Badge variant="neutral">ENSBBA</Badge>
            </div>
            <h2 className="text-[length:var(--text-xl)] font-bold">{filiere.name}</h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              {filiere.shortDesc}
            </p>
            <div className="border-t border-[var(--border)] pt-3 text-xs font-semibold text-[var(--text-muted)]">
              Rôle JEB : présentation scientifique (ven. 5 fév.) · pique-nique &amp; jeux (sam. 6
              fév.)
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/j-y-serai" variant="primary" size="md">
          Créer mon affiche aux couleurs de ma filière
        </ButtonLink>
        <ButtonLink href="/programme" variant="secondary" size="md">
          Voir le programme
        </ButtonLink>
      </div>
    </section>
  );
}
