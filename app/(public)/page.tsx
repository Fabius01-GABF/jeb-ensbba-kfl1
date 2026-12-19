import React from "react";
import { Calendar, MapPin, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SITE_CONFIG } from "@/lib/site";

export default function HomePage() {
  return (
    <section className="container-jeb py-12 sm:py-16">
      <div className="max-w-3xl space-y-5">
        <Badge variant="red">
          {SITE_CONFIG.edition} · {SITE_CONFIG.datesLabel}
        </Badge>
        <h1
          className="font-extrabold tracking-tight text-[var(--text)]"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-hero)",
            lineHeight: 1.02,
          }}
        >
          {SITE_CONFIG.fullName}
        </h1>
        <p
          className="font-semibold text-[var(--text-2xl)]"
          style={{ fontFamily: "var(--font-script)", color: "var(--jeb-red-600)" }}
        >
          {SITE_CONFIG.theme}
        </p>
        <p className="max-w-2xl text-[var(--text-lg)] text-[var(--text-muted)]">
          Deux jours pour apprendre, partager, célébrer l&apos;excellence et faire corps à
          l&apos;ENSBBA de Dassa-Zoumè. Fondations techniques prêtes pour les phases suivantes.
        </p>
        <div className="flex flex-wrap items-center gap-4 font-semibold text-[var(--text-muted)] text-[var(--text-sm)]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            {SITE_CONFIG.datesLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
            {SITE_CONFIG.venue}
          </span>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/_styleguide" variant="primary" size="lg">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Voir le Styleguide (P0)
          </ButtonLink>
          <ButtonLink href="/j-y-serai" variant="secondary" size="lg">
            Créer mon affiche
          </ButtonLink>
        </div>
      </div>

      <div className="mt-14 space-y-6">
        <SectionHeader
          number="01"
          title="Socle technique P0 en place"
          subtitle="Design tokens, typographies self-hosted, accessibilité et schéma Supabase prêts pour le développement de l'accueil (P1a) et du générateur « J'y serai » (P1b)."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Card interactive accentColor="var(--jeb-blue-700)">
            <h3 className="font-bold text-[var(--text-lg)]">Design System</h3>
            <p className="mt-1.5 text-[var(--text-muted)] text-[var(--text-sm)]">
              Variables CSS, preset Tailwind, composants de base et contraste AA vérifiés.
            </p>
          </Card>
          <Card interactive accentColor="var(--jeb-green-700)">
            <h3 className="font-bold text-[var(--text-lg)]">Base Supabase</h3>
            <p className="mt-1.5 text-[var(--text-muted)] text-[var(--text-sm)]">
              Schéma SQL avec RLS, fonction de réservation atomique et script de seed.
            </p>
          </Card>
          <Card interactive accentColor="var(--jeb-red-600)">
            <h3 className="font-bold text-[var(--text-lg)]">Qualité & CI</h3>
            <p className="mt-1.5 text-[var(--text-muted)] text-[var(--text-sm)]">
              Lint, TypeScript strict, Vitest, Playwright 360 px et workflow GitHub Actions.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
