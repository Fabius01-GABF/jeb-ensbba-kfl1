import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { Award, Mic, Sparkles } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Intervenants, jury & marraine",
  description:
    "Conférence scientifique, jury des concours et marraine de la 1ʳᵉ édition de la JEB 2027.",
};

export default function IntervenantsPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Intervenants & Jury" }]} />
        <Badge variant="amber">Marraine annoncée · Intervenants à venir</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Intervenants, jury &amp; marraine
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Découvrez l&apos;affiche officielle de la Marraine de cette 1ʳᵉ édition ainsi que les
          prochains noms du panel et du jury scientifique.
        </p>
      </div>

      {/* Affiche officielle La Marraine */}
      <Card className="grid items-center gap-6 overflow-hidden p-5 md:grid-cols-12 md:p-7">
        <div className="md:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-lg)] bg-[#FFFFFF] shadow-[var(--shadow-sm)]">
            <Image
              src="/images/affiche-marraine-jeb.jpg"
              alt="Affiche officielle La Marraine — Vice-Rectrice chargée des Affaires Académiques (JEB 2027, 5–6 février à partir de 09h)"
              fill
              sizes="(max-width: 768px) 92vw, 380px"
              className="object-contain"
            />
          </div>
        </div>
        <div className="space-y-4 md:col-span-7">
          <Badge variant="amber">La Marraine · 1ʳᵉ édition</Badge>
          <h2
            className="text-[length:var(--text-2xl)] font-extrabold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Vice-Rectrice chargée des Affaires Académiques
          </h2>
          <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--text-muted)]">
            Rendez-vous les <strong>5 &amp; 6 février 2027 à partir de 09h00</strong> à
            l&apos;ENSBBA de Dassa-Zoumè.
          </p>
          <ul className="grid gap-2 text-[length:var(--text-sm)] text-[var(--text)] sm:grid-cols-2">
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3 font-semibold">
              Panel d&apos;échange scientifique
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3 font-semibold">
              Présentation de l&apos;historique de l&apos;école
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3 font-semibold">
              Présentation de projets par filière avec distinction
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3 font-semibold">
              Possibilité de financement et de distinction
            </li>
          </ul>
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card accentColor="var(--jeb-amber-400)" className="space-y-3">
          <Sparkles className="h-5 w-5 text-[var(--jeb-amber-400)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Marraine de l&apos;édition</h2>
          <Badge variant="amber">Annoncée</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Vice-Rectrice chargée des Affaires Académiques (UNSTIM).
          </p>
        </Card>

        <Card accentColor="var(--jeb-blue-700)" className="space-y-3">
          <Mic className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Panel scientifique</h2>
          <Badge variant="neutral">À venir</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Conférence et session questions-réponses autour du thème de l&apos;édition. Intervenants
            et sous-thème à venir.
          </p>
        </Card>

        <Card accentColor="var(--jeb-green-700)" className="space-y-3">
          <Award className="h-5 w-5 text-[var(--secondary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Jury scientifique</h2>
          <Badge variant="neutral">À venir</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Membres du jury chargés d&apos;évaluer les concours scientifiques et les présentations
            des filières le vendredi 5 février 2027.
          </p>
        </Card>
      </div>
    </section>
  );
}
