import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Galerie JEB 2027",
  description:
    "Affiches officielles, visuels disponibles et futurs albums photo de la 1ʳᵉ Journée des Étudiants Biotechnologues.",
};

const AVAILABLE_POSTERS = [
  {
    title: "Affiche officielle — JEB 2027",
    caption:
      "La Journée des Étudiants Biotechnologues · ENSBBA · Ensemble pour la science et l'excellence",
    src: "/images/affiche-officielle-jeb.jpg",
    alt: "Affiche officielle de la Journée des Étudiants Biotechnologues (JEB) — ENSBBA",
  },
  {
    title: "Affiche La Marraine — JEB 2027",
    caption: "Vice-Rectrice chargée des Affaires Académiques · 5–6 février 2027 dès 09h",
    src: "/images/affiche-marraine-jeb.jpg",
    alt: "Affiche officielle La Marraine de la JEB 2027",
  },
  {
    title: "Partenaire Médiatique — L'Œil de l'UNSTIM",
    caption: "Avec nous, l'information est à votre portée · 5–6 février 2027",
    src: "/images/partenaire-oeil-unstim.jpg",
    alt: "Affiche officielle L'Œil de l'UNSTIM, partenaire médiatique de la JEB 2027",
  },
  {
    title: "Partenaire d'Organisation — Dr ADJE Bienvenue",
    caption: "Entrepreneur, fondateur de l'entreprise ABC Grower · 5–6 février 2027",
    src: "/images/partenaire-dr-adje-bienvenue.jpg",
    alt: "Affiche officielle Dr ADJE Bienvenue (ABC Grower), partenaire d'organisation de la JEB 2027",
  },
  {
    title: "Partenaire Médiatique — Club RFI D-Z / FEUNSTIM",
    caption: "Avec la FEUNSTIM, l'histoire s'écrit au présent · 5–6 février 2027",
    src: "/images/partenaire-club-rfi.jpg",
    alt: "Affiche officielle Club RFI D-Z / FEUNSTIM, partenaire médiatique de la JEB 2027",
  },
  {
    title: "Partenaire de prestation — Éternel Encre",
    caption: "Poème / Slam · 5–6 février 2027 à l'ENSBBA",
    src: "/images/partenaire-eternel-encre.jpg",
    alt: "Affiche officielle Éternel Encre, partenaire de prestation de la JEB 2027",
  },
  {
    title: "Partenaire — Shakespeare's Corner",
    caption: "Talk Your Style · 5–6 février 2027 à l'ENSBBA",
    src: "/images/partenaire-shakespeares-corner.jpg",
    alt: "Affiche officielle Shakespeare's Corner, partenaire de la JEB 2027",
  },
  {
    title: "Partenaire — Club Rotaract Hills fraternity",
    caption: "Partenaire officiel de la JEB 2027 · 5–6 février 2027",
    src: "/images/partenaire-rotaract-hills.jpg",
    alt: "Affiche officielle Club Rotaract Hills fraternity, partenaire de la JEB 2027",
  },
  {
    title: "Grand Championnat Inter-Filières de Football",
    caption: "Pelouse de Vèdji · Juste à la reprise (janvier) · 5 Filières - 1 Trophée",
    src: "/images/affiche-championnat-football-jeb.jpg",
    alt: "Affiche officielle du Grand Championnat Inter-Filières de Football — JEB 2027",
  },
  {
    title: "Appel aux Sponsors & Partenaires",
    caption: "Flyer officiel BSFE ENSBBA (+700 participants attendus)",
    src: "/images/flyer-sponsors-jeb.jpg",
    alt: "Affiche officielle Appel aux Sponsors & Partenaires JEB 2027",
  },
  {
    title: "Tee-shirt officiel — Vue studio",
    caption: "Modèle blanc coton disponible avec le Pack JEB ou seul",
    src: "/images/tshirt/jeb-tshirt-studio.jpg",
    alt: "Rendu studio 3D du tee-shirt officiel JEB 2027",
  },
];

export default function GaleriePage() {
  return (
    <section className="container-jeb max-w-5xl space-y-10 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Galerie" }]} />
        <Badge variant="amber">Visuels &amp; affiches disponibles</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Galerie &amp; affiches officielles
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Retrouve ici les affiches déjà publiées pour la 1ʳᵉ édition avant l&apos;ouverture des
          albums photo des 5 et 6 février 2027.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {AVAILABLE_POSTERS.map((poster) => (
          <Card key={poster.src} interactive className="flex flex-col gap-3 p-3.5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#FFFFFF]">
              <Image
                src={poster.src}
                alt={poster.alt}
                fill
                sizes="(max-width: 768px) 92vw, 320px"
                className="object-contain p-1 transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.03]"
              />
            </div>
            <div className="space-y-1 px-1">
              <h2
                className="text-[length:var(--text-base)] font-bold text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {poster.title}
              </h2>
              <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
                {poster.caption}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="space-y-4 border-dashed">
        <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
          <Camera className="h-5 w-5" aria-hidden="true" />
          <h2>Albums de l&apos;événement — Bientôt disponible</h2>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
          Les albums photo des deux journées, les moments forts culturels et le palmarès des
          distinctions seront publiés ici dans la semaine suivant l&apos;événement (5–6 février
          2027).
        </p>
        <ButtonLink href="/j-y-serai" variant="primary" size="md">
          En attendant, crée ton affiche « J&apos;y serai »
        </ButtonLink>
      </Card>
    </section>
  );
}
