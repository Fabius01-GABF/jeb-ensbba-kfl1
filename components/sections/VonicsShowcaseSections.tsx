"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, Sparkles } from "lucide-react";
import { HeroBiotechIllustration } from "@/components/brand/Motifs";
import { ButtonLink } from "@/components/ui/Button";

export interface HeroFiliereItem {
  code: string;
  name: string;
  shortDesc: string;
  accent: string;
}

const FALLBACK_POS = { top: "20%", left: "22%" } as const;

const NODE_POSITIONS: ReadonlyArray<{ top: string; left: string }> = [
  { top: "20%", left: "22%" },
  { top: "18%", left: "72%" },
  { top: "50%", left: "78%" },
  { top: "72%", left: "66%" },
  { top: "68%", left: "24%" },
];

/**
 * Scène laboratoire interactive inspirée de la séquence d'ouverture Vonics :
 * boîte de Pétri + nœuds cliquables pour explorer les 5 filières de l'ENSBBA.
 */
export function HeroBiotechStage({ filieres }: { filieres: HeroFiliereItem[] }) {
  const items = filieres.slice(0, 5);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = items[selectedIndex] ?? items[0];

  if (!active) return null;

  return (
    <div className="animate-jeb-rise jeb-delay-2 mx-auto w-full max-w-[460px] rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5 shadow-[var(--shadow-lg)]">
      {/* Fenêtre laboratoire interactive */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-xl)-8px)] bg-[#10242A]">
        <Image
          src="/images/hero-biotech-lab.jpg"
          alt="Culture in vitro et biotechnologies appliquées à l'ENSBBA"
          fill
          priority
          sizes="(max-width: 1024px) 92vw, 440px"
          className="object-cover object-[68%_48%] opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(18,21,18,0.72)] via-[rgba(18,21,18,0.16)] to-[rgba(18,21,18,0.32)]"
        />

        {/* Barre supérieure laboratoire */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[rgba(255,255,255,0.2)] bg-[rgba(18,21,18,0.74)] px-3 py-1 text-[11px] font-bold text-[#FFFFFF] backdrop-blur-md">
            <span
              className="h-2 w-2 rounded-full bg-[#E4FC56] motion-safe:animate-pulse"
              aria-hidden="true"
            />
            Pôle ENSBBA · {items.length} filières
          </span>
          <span className="rounded-[var(--radius-pill)] bg-[#E4FC56] px-2.5 py-0.5 text-[11px] font-extrabold text-[#121512]">
            {active.code}
          </span>
        </div>

        {/* Nœuds interactifs positionnés autour du pôle Pétri */}
        {items.map((filiere, idx) => {
          const pos = NODE_POSITIONS[idx] ?? FALLBACK_POS;
          const isSelected = idx === selectedIndex;

          return (
            <button
              key={filiere.code}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-pressed={isSelected}
              style={{ top: pos.top, left: pos.left }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-[var(--radius-pill)] px-3 py-1.5 text-xs font-extrabold transition duration-[var(--dur-fast)] ${
                isSelected
                  ? "z-10 scale-110 bg-[#E4FC56] text-[#121512] shadow-[0_0_0_5px_rgba(228,252,86,0.28)]"
                  : "border border-[rgba(255,255,255,0.3)] bg-[rgba(18,21,18,0.72)] text-[#FFFFFF] backdrop-blur-md hover:bg-[#FFFFFF] hover:text-[#121512]"
              }`}
            >
              {filiere.code}
              <span className="sr-only"> — Découvrir la filière {filiere.name}</span>
            </button>
          );
        })}

        {/* Rappel dates bas de fenêtre */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-[11px] font-bold text-[rgba(255,255,255,0.92)]">
          <span>Dassa-Zoumè · UNSTIM</span>
          <span className="rounded-[var(--radius-pill)] bg-[rgba(18,21,18,0.72)] px-2.5 py-0.5 backdrop-blur-md">
            5–6 février 2027
          </span>
        </div>
      </div>

      {/* Panneau de lecture dynamique + curseur Vonics */}
      <div className="space-y-3 px-2.5 pt-3.5 pb-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.06em] text-[var(--secondary)] uppercase">
              Filière sélectionnée · {selectedIndex + 1}/{items.length}
            </p>
            <h2
              className="mt-0.5 truncate text-[length:var(--text-base)] font-bold text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {active.name}
            </h2>
            <p className="mt-0.5 line-clamp-2 text-[length:var(--text-xs)] text-[var(--text-muted)]">
              {active.shortDesc}
            </p>
          </div>
          <Link
            href="/filieres"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text)] transition hover:border-[#121512] hover:bg-[#121512] hover:text-[#FFFFFF]"
            aria-label="Explorer toutes les filières"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Sélecteur rapide façon scrubber */}
        <div
          role="group"
          aria-label="Parcourir les filières"
          className="flex items-center justify-between gap-1 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-subtle)] p-1"
        >
          {items.map((filiere, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={filiere.code}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`min-h-[34px] flex-1 cursor-pointer rounded-[var(--radius-pill)] px-2 text-[11px] font-bold transition duration-[var(--dur-fast)] ${
                  isSelected
                    ? "bg-[#121512] text-[#FFFFFF] shadow-[var(--shadow-sm)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {filiere.code}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Jauges verticales interactives façon Vonics ("Cinq filières. Une même ambition.") :
 * bascule entre la vue synthèse et la vue édition complète.
 */
export function FiliereImpactBars({ expectedParticipants }: { expectedParticipants: number }) {
  const [expandedMode, setExpandedMode] = useState(true);

  const metrics = [
    {
      label: "Participants",
      value: `+${expectedParticipants}`,
      sub: "Attendus",
      pctOn: 94,
      pctOff: 62,
    },
    {
      label: "Filières",
      value: "5",
      sub: "ENSBBA",
      pctOn: 78,
      pctOff: 48,
    },
    {
      label: "Jours",
      value: "2",
      sub: "5–6 fév.",
      pctOn: 68,
      pctOff: 42,
    },
    {
      label: "Pass JEB",
      value: "1ʳᵉ",
      sub: "Édition",
      pctOn: 86,
      pctOff: 54,
    },
  ];

  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-md)] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--jeb-mint-100)] px-3 py-1 text-[11px] font-bold text-[#121512]">
            <span className="h-2 w-2 rounded-full bg-[#157A42]" aria-hidden="true" />
            Impact &amp; ampleur JEB
          </span>
          <h3
            className="mt-2 text-[length:var(--text-xl)] font-bold tracking-[-0.02em] text-[var(--text)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Cinq filières. Une même ambition.
          </h3>
        </div>
        <span className="text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">
          Dassa-Zoumè · UNSTIM
        </span>
      </div>

      {/* 4 colonnes verticales à dégradé émeraude */}
      <div className="mt-6 grid grid-cols-4 items-end gap-2.5 sm:gap-4">
        {metrics.map((metric) => {
          const heightPct = expandedMode ? metric.pctOn : metric.pctOff;
          return (
            <div key={metric.label} className="flex flex-col items-center gap-2">
              <div className="relative flex h-44 w-full items-end overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-1.5 sm:h-52">
                <div
                  className="bg-vonics-mint flex w-full flex-col justify-between rounded-[calc(var(--radius-lg)-6px)] px-2 py-2.5 text-[#121512] transition-all duration-500 motion-reduce:transition-none"
                  style={{ height: `${heightPct}%` }}
                >
                  <span
                    className="text-[clamp(0.95rem,2.4vw,1.35rem)] leading-none font-extrabold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {metric.value}
                  </span>
                  <span className="truncate text-[10px] font-bold tracking-wide uppercase opacity-80 sm:text-[11px]">
                    {metric.sub}
                  </span>
                </div>
              </div>
              <span className="max-w-full truncate px-0.5 text-center text-[10px] font-semibold text-[var(--text-muted)] sm:text-xs">
                {metric.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bascule interactive façon pilule Vonics */}
      <div className="mt-6 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setExpandedMode((prev) => !prev)}
          aria-pressed={expandedMode}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-subtle)] py-1.5 pr-2 pl-4 text-[length:var(--text-xs)] font-bold text-[var(--text)] transition hover:border-[var(--border-strong)] sm:text-[length:var(--text-sm)]"
        >
          <span>{expandedMode ? "Mode JEB complète activé" : "Activer la vue complète"}</span>
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
              expandedMode ? "bg-[#E4FC56] text-[#121512]" : "bg-[#121512] text-[#FFFFFF]"
            }`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * Accordéon interactif en 3 temps façon Vonics ("Our model") :
 * l'étape active s'ouvre sur un dégradé vert menthe avec l'illustration ADN 3D JEB.
 */
export function JySeraiModelAccordion() {
  const [openStep, setOpenStep] = useState<number>(0);

  const steps = [
    {
      num: "01",
      title: "Crée ton affiche « J'y serai »",
      tag: "100 % privé sur ton téléphone",
      desc: "Importe ta photo ou prends un selfie, ajuste le cadrage, ajoute ton nom et ta filière. Tout se calcule dans ton navigateur sans jamais envoyer ta photo sur un serveur.",
      ctaHref: "/j-y-serai",
      ctaLabel: "Ouvrir le studio d'affiche",
      showDNAVisual: true,
    },
    {
      num: "02",
      title: "Choisis ton pass & réserve sur WhatsApp",
      tag: "Sans paiement en ligne",
      desc: "Sélectionne le Pass JEB, le Pack JEB (pass + tee-shirt officiel) ou le tee-shirt seul avec ta taille. Ta commande s'ouvre directement dans WhatsApp avec un récapitulatif prêt à envoyer.",
      ctaHref: "/billetterie",
      ctaLabel: "Voir les pass & tarifs",
      showDNAVisual: false,
    },
    {
      num: "03",
      title: "Reçois ton QR & retire ton tee-shirt",
      tag: "Billet nominatif vérifié",
      desc: "Après validation par le BSFE, tu obtiens ton billet QR nominatif accessible à tout moment depuis « Mes billets » pour l'accueil et le retrait sur le campus.",
      ctaHref: "/mes-billets",
      ctaLabel: "Retrouver mes billets",
      showDNAVisual: false,
    },
  ];

  return (
    <div className="min-w-0 space-y-3">
      {steps.map((step, idx) => {
        const isOpen = openStep === idx;

        return (
          <div
            key={step.num}
            className={`min-w-0 overflow-hidden rounded-[var(--radius-xl)] border transition-all duration-[var(--dur)] ${
              isOpen
                ? "bg-vonics-mint-soft border-[var(--secondary)] shadow-[var(--shadow-md)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenStep(idx)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left sm:px-6 sm:py-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    isOpen ? "bg-[#E4FC56] text-[#121512]" : "bg-[var(--bg-subtle)] text-[#121512]"
                  }`}
                >
                  {step.num}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[length:var(--text-base)] leading-snug font-bold text-[#121512] sm:text-[length:var(--text-lg)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                  isOpen
                    ? "border-[#121512] bg-[#121512] text-[#FFFFFF]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-[#121512]"
                }`}
                aria-hidden="true"
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>

            {isOpen && (
              <div className="min-w-0 space-y-4 px-4 pb-5 sm:px-6 sm:pb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[#E4FC56] px-3 py-1 text-[11px] font-extrabold text-[#121512]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {step.tag}
                  </span>
                </div>

                <p className="text-[length:var(--text-sm)] leading-relaxed font-medium text-[#121512]/85">
                  {step.desc}
                </p>

                {step.showDNAVisual && (
                  <div className="w-full max-w-sm transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.015]">
                    <HeroBiotechIllustration />
                  </div>
                )}

                <div>
                  <ButtonLink
                    href={step.ctaHref}
                    variant="primary"
                    size="md"
                    className="max-w-full"
                  >
                    {step.ctaLabel}
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
