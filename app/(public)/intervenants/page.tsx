import type { Metadata } from "next";
import React from "react";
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
        <Badge variant="neutral">Annoncé prochainement</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Intervenants, jury &amp; marraine
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Les noms complets et biographies seront publiés dès validation officielle par la
          commission Scientifique et le BSFE.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card accentColor="var(--jeb-amber-400)" className="space-y-3">
          <Sparkles className="h-5 w-5 text-[var(--jeb-amber-400)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Marraine de l&apos;édition</h2>
          <Badge variant="neutral">Identité à confirmer</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Vice-Rectrice chargée des Affaires Académiques (à confirmer officiellement).
          </p>
        </Card>

        <Card accentColor="var(--jeb-blue-700)" className="space-y-3">
          <Mic className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Panel scientifique</h2>
          <Badge variant="neutral">Annoncé prochainement</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Conférence et session questions-réponses autour du thème « Sciences au service de
            l&apos;Homme ». Intervenants et sous-thème à annoncer.
          </p>
        </Card>

        <Card accentColor="var(--jeb-green-700)" className="space-y-3">
          <Award className="h-5 w-5 text-[var(--secondary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-xl)] font-bold">Jury scientifique</h2>
          <Badge variant="neutral">Annoncé prochainement</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Membres du jury chargés d&apos;évaluer les concours scientifiques et les présentations
            des filières le vendredi 5 février 2027.
          </p>
        </Card>
      </div>
    </section>
  );
}
