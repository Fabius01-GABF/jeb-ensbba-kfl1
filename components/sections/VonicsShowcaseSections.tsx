"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, Sparkles } from "lucide-react";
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
  const [inView, setInView] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight + 40) {
      setInView(true);
      return;
    }

    setInView(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px 60px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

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
    <div
      ref={cardRef}
      className={`rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-md)] transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none sm:p-7 ${
        inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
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

      {/* 4 colonnes verticales à dégradé émeraude + onde de chargement vert/blanc */}
      <div className="mt-6 grid grid-cols-4 items-end gap-2.5 sm:gap-4">
        {metrics.map((metric, idx) => {
          const targetPct = expandedMode ? metric.pctOn : metric.pctOff;
          const heightPct = inView ? targetPct : 14;
          return (
            <div
              key={metric.label}
              style={{ transitionDelay: inView ? `${idx * 55}ms` : "0ms" }}
              className={`flex flex-col items-center gap-2 transition-[opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none ${
                inView ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
              }`}
            >
              <div className="relative flex h-44 w-full items-end overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-1.5 sm:h-52">
                <div
                  className="bg-vonics-mint relative flex w-full flex-col justify-between overflow-hidden rounded-[calc(var(--radius-lg)-6px)] px-2 py-2.5 text-[#121512] transition-all duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{
                    height: `${heightPct}%`,
                    transitionDelay: inView ? `${60 + idx * 65}ms` : "0ms",
                  }}
                >
                  {/* Onde de chargement vert/blanc montante à l'intérieur du tube */}
                  <div
                    aria-hidden="true"
                    style={{ animationDelay: `${idx * 260}ms` }}
                    className="animate-jeb-tube-load pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.72)_45%,rgba(34,180,99,0.28)_75%,rgba(255,255,255,0)_100%)]"
                  />
                  {/* Ménisque lumineux en haut du liquide */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FFFFFF]/80 via-[#E4FC56]/70 to-[#FFFFFF]/80"
                  />

                  <span
                    className="relative z-10 text-[clamp(0.95rem,2.4vw,1.35rem)] leading-none font-extrabold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {metric.value}
                  </span>
                  <span className="relative z-10 truncate text-[10px] font-bold tracking-wide uppercase opacity-80 sm:text-[11px]">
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
      title: "Choisis ta taille & réserve sur WhatsApp",
      tag: "Tarif unique · 2 500 F CFA",
      desc: "Un seul tarif définitif de 2 500 F CFA donnant droit au tee-shirt officiel JEB et à la restauration sur les deux jours. Ta commande s'ouvre directement dans WhatsApp.",
      ctaHref: "/billetterie",
      ctaLabel: "Prendre mon pass (2 500 F)",
      showDNAVisual: false,
    },
    {
      num: "03",
      title: "Valide & retire ton pass",
      tag: "Retrait ou livraison",
      desc: "Après confirmation avec le comité sur WhatsApp, règle par Mobile Money ou en espèces et retire ton pass ou ton tee-shirt au campus (ou en livraison à Dassa-Zoumè).",
      ctaHref: "/billetterie",
      ctaLabel: "Accéder à la billetterie",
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
                  <div className="w-full max-w-sm overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[#FFFFFF] p-2 shadow-[var(--shadow-sm)] transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.015]">
                    <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)]">
                      <Image
                        src="/images/affiche-officielle-jeb.jpg"
                        alt="Affiche officielle de la Journée des Étudiants Biotechnologues (JEB) — ENSBBA"
                        fill
                        sizes="(max-width: 640px) 86vw, 360px"
                        className="object-contain"
                      />
                    </div>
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
