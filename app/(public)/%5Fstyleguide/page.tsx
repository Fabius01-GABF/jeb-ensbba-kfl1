import type { Metadata } from "next";
import React from "react";
import { MessageCircle, QrCode } from "lucide-react";
import { InstitutionalLogoPlaceholder, JebLogo } from "@/components/brand/Logos";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextareaField, TextInput } from "@/components/ui/FormFields";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatFcfa } from "@/lib/format/fcfa";

export const metadata: Metadata = {
  title: "Styleguide — Design System JEB 2027",
  robots: { index: false, follow: false },
};

const BRAND_COLORS = [
  { name: "Obsidienne (--jeb-navy-900 / --primary)", hex: "#121512", text: "#FFFFFF" },
  { name: "Émeraude BSFE (--jeb-green-700 / --secondary)", hex: "#157A42", text: "#FFFFFF" },
  { name: "Vert Menthe (--jeb-green-500)", hex: "#22B463", text: "#121512" },
  { name: "Citron Acide (--jeb-amber-400 / --accent)", hex: "#E4FC56", text: "#121512" },
  { name: "Fond Laboratoire (--jeb-ice-50 / --bg)", hex: "#F6F7F4", text: "#121512" },
  { name: "Surface Pure (--jeb-white)", hex: "#FFFFFF", text: "#121512" },
  { name: "Bordure Pierre (--border)", hex: "#E2E5DC", text: "#121512" },
  { name: "Encre atténuée (--jeb-ink-600)", hex: "#4E554E", text: "#FFFFFF" },
];

const FILIERE_COLORS = [
  { code: "BM", name: "Biotechnologie Médicale", hex: "#D42B2B", text: "#FFFFFF" },
  { code: "BP", name: "Biotechnologie Pharmaceutique", hex: "#7B3FE4", text: "#FFFFFF" },
  { code: "GBA", name: "Génétique, Biotech & Applications", hex: "#1B3FB8", text: "#FFFFFF" },
  { code: "GBB", name: "Génie Biologique & Bioprocédés", hex: "#E07B12", text: "#0E1330" },
  { code: "DN", name: "Diététique et Nutrition", hex: "#1F7A3A", text: "#FFFFFF" },
];

export default function StyleguidePage() {
  return (
    <div className="container-jeb space-y-14 py-12">
      <header className="space-y-3 border-b border-[var(--border)] pb-8">
        <Badge variant="neutral">Page interne · noindex</Badge>
        <h1
          className="font-extrabold"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Styleguide JEB 2027
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Référentiel visuel issu de <code>docs/04_DESIGN_SYSTEM.md</code> et{" "}
          <code>technical/tokens.css</code> : couleurs, typographies, composants, billet et gabarits
          « J&apos;y serai ».
        </p>
      </header>

      {/* 1. Couleurs */}
      <section className="space-y-6">
        <SectionHeader
          number="01"
          title="Couleurs & contrastes AA"
          subtitle="Palette marque + couleurs d'accent par filière. L'orange GBB et l'ambre utilisent un texte sombre #0E1330 pour respecter le ratio AA."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_COLORS.map((c) => (
            <div
              key={c.name}
              className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)]"
            >
              <div
                className="flex h-20 items-end p-3 text-xs font-bold"
                style={{ backgroundColor: c.hex, color: c.text }}
              >
                {c.hex}
              </div>
              <div className="p-3 text-[length:var(--text-xs)] font-semibold">{c.name}</div>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          {FILIERE_COLORS.map((f) => (
            <div
              key={f.code}
              className="rounded-[var(--radius-md)] p-4 shadow-[var(--shadow-sm)]"
              style={{ backgroundColor: f.hex, color: f.text }}
            >
              <div className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                {f.code}
              </div>
              <div className="mt-1 text-xs font-medium">{f.name}</div>
              <div className="mt-2 text-[11px] opacity-80">{f.hex}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Typographie */}
      <section className="space-y-6">
        <SectionHeader number="02" title="Typographie" />
        <Card className="space-y-5">
          <div>
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Display — Bricolage Grotesque 800 (effet flyer sur H1)
            </span>
            <p
              className="font-display-flyer mt-1 font-extrabold text-[var(--primary)]"
              style={{ fontSize: "var(--text-3xl)", lineHeight: 1.05 }}
            >
              Journée des Étudiants Biotechnologues
            </p>
          </div>
          <div>
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Script — Caveat 600 (accroches ≤ 6 mots)
            </span>
            <p
              className="mt-1 font-semibold text-[var(--jeb-red-600)]"
              style={{ fontFamily: "var(--font-script)", fontSize: "var(--text-2xl)" }}
            >
              Science et technologie au service de l&apos;Homme
            </p>
          </div>
          <div>
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Corps — Plus Jakarta Sans 400 / 500 / 700
            </span>
            <p className="mt-1 max-w-prose text-[length:var(--text-base)] text-[var(--text)]">
              Deux jours pour apprendre, partager, célébrer l&apos;excellence et faire corps à
              l&apos;ENSBBA. Pack indicatif : <strong>{formatFcfa(2500)}</strong>.
            </p>
          </div>
        </Card>
      </section>

      {/* 3. Boutons & Badges */}
      <section className="space-y-6">
        <SectionHeader number="03" title="Boutons & Badges" />
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primaire</Button>
            <Button variant="secondary">Secondaire</Button>
            <Button variant="accent">Accent rouge</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="whatsapp">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </Button>
            <Button variant="primary" size="lg">
              Taille LG
            </Button>
            <Button variant="primary" loading>
              Chargement
            </Button>
            <Button variant="primary" disabled>
              Désactivé
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] pt-5">
            <Badge variant="red">Biotechnologues</Badge>
            <Badge variant="green">Inclus</Badge>
            <Badge variant="amber">Distinction</Badge>
            <Badge variant="neutral">À confirmer</Badge>
            <Badge variant="blue">Vendredi 5 fév.</Badge>
          </div>
        </Card>
      </section>

      {/* 4. Cartes & Champs */}
      <section className="space-y-6">
        <SectionHeader number="04" title="Cartes & Champs de formulaire" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card interactive accentColor="var(--jeb-blue-700)" className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[length:var(--text-xl)] font-bold">
                  Pack JEB — Pass + Tee-shirt
                </h3>
                <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                  Accès 2 jours + restauration + tee-shirt officiel
                </p>
              </div>
              <Badge variant="neutral">À confirmer</Badge>
            </div>
            <p
              className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatFcfa(2500)}
            </p>
            <Button variant="primary" className="w-full">
              Commander via WhatsApp
            </Button>
          </Card>

          <Card className="space-y-4">
            <TextInput
              id="sg-name"
              label="Nom complet"
              placeholder="Ex. Aïcha Bello"
              hint="Apparaîtra sur ton billet ou ton affiche."
              required
            />
            <SelectField
              id="sg-filiere"
              label="Filière"
              options={[
                { value: "BM", label: "BM — Biotechnologie Médicale" },
                { value: "BP", label: "BP — Biotechnologie Pharmaceutique" },
                { value: "GBA", label: "GBA — Génétique, Biotech & Applications" },
                { value: "GBB", label: "GBB — Génie Biologique & Bioprocédés" },
                { value: "DN", label: "DN — Diététique et Nutrition" },
              ]}
            />
            <TextInput
              id="sg-phone"
              label="Téléphone WhatsApp"
              defaultValue="+229 01"
              error="Entre un numéro WhatsApp valide à 10 chiffres."
              required
            />
            <TextareaField
              id="sg-msg"
              label="Message"
              placeholder="Ta question pour l'équipe d'organisation…"
            />
          </Card>
        </div>
      </section>

      {/* 5. Billet & Gabarits J'y serai */}
      <section className="space-y-6">
        <SectionHeader
          number="05"
          title="Aperçus Billet QR & Gabarits « J'y serai »"
          subtitle="Maquettes de référence avec données fictives avant implémentation dynamique en P1b et P4."
        />
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--primary)] px-4 py-3 text-[var(--jeb-white)]">
              <span className="font-bold">BILLET JEB 2027</span>
              <span className="font-mono text-xs">JEB-7K9P2M4X</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Titulaire</p>
                <p className="text-lg font-extrabold">Aïcha Bello</p>
                <p className="text-xs text-[var(--text-muted)]">Pack JEB · Taille M · V &amp; S</p>
                <Badge variant="green">VALIDE</Badge>
              </div>
              <div
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)]"
                aria-label="Emplacement QR code exemple"
              >
                <QrCode className="h-14 w-14 text-[var(--jeb-ink-900)]" aria-hidden="true" />
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
            {[
              { name: "Royal", bg: "#F3F6FC", fg: "#0E1330", accent: "#1B3FB8" },
              { name: "Science", bg: "#1F7A3A", fg: "#FFFFFF", accent: "#F5B83D" },
              { name: "Nuit", bg: "#0B1B5C", fg: "#FFFFFF", accent: "#F5B83D" },
              { name: "Filière (BM)", bg: "#D42B2B", fg: "#FFFFFF", accent: "#FFFFFF" },
            ].map((tpl) => (
              <div
                key={tpl.name}
                className="flex aspect-square flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border)] p-3.5 shadow-[var(--shadow-sm)]"
                style={{ backgroundColor: tpl.bg, color: tpl.fg }}
              >
                <span className="text-[11px] font-bold tracking-wider uppercase opacity-80">
                  JEB 2027
                </span>
                <div>
                  <span
                    className="block text-lg leading-none font-semibold"
                    style={{ fontFamily: "var(--font-script)", color: tpl.accent }}
                  >
                    J&apos;y serai !
                  </span>
                  <span className="mt-1 block text-xs font-bold">{tpl.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Logos & Placeholders */}
      <section className="space-y-4">
        <SectionHeader number="06" title="Logos & emplacements en attente" />
        <Card className="flex flex-wrap items-center gap-4">
          <JebLogo />
          <InstitutionalLogoPlaceholder org="ENSBBA" tone="light" />
          <InstitutionalLogoPlaceholder org="BSFE" tone="light" />
          <InstitutionalLogoPlaceholder org="UNSTIM" tone="light" />
        </Card>
      </section>
    </div>
  );
}
