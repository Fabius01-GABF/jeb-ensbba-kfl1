"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Shirt } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export type TshirtViewKey = "face" | "dos" | "studio";

interface TshirtViewOption {
  key: TshirtViewKey;
  label: string;
  src: string;
  alt: string;
  caption: string;
}

const TSHIRT_VIEWS: TshirtViewOption[] = [
  {
    key: "studio",
    label: "Vue studio",
    src: "/images/tshirt/jeb-tshirt-studio.jpg",
    alt: "Rendu studio 3D du tee-shirt officiel JEB 2027",
    caption: "Rendu studio 3D du tee-shirt officiel blanc",
  },
  {
    key: "face",
    label: "Face",
    src: "/images/tshirt/jeb-tshirt-face.webp",
    alt: "Aperçu face du tee-shirt officiel JEB 2027 blanc avec logos BSFE ENSBBA, ENSBBA et hélice ADN bleue",
    caption: "Face : blasons BSFE ENSBBA & ENSBBA + hélice ADN",
  },
  {
    key: "dos",
    label: "Dos",
    src: "/images/tshirt/jeb-tshirt-dos.webp",
    alt: "Aperçu dos du tee-shirt officiel JEB 2027 avec inscription Journée des Etudiants Biotechnologues (1ère Edition) et Science et Technologie au service de l'homme",
    caption: "Dos : Journée des Étudiants Biotechnologues (1ʳᵉ Édition)",
  },
];

interface TshirtPreviewCardProps {
  variant?: "compact" | "showcase";
  defaultView?: TshirtViewKey;
  dark?: boolean;
}

export function TshirtPreviewCard({
  variant = "compact",
  defaultView,
  dark = false,
}: TshirtPreviewCardProps) {
  const initialView: TshirtViewKey = defaultView ?? (variant === "showcase" ? "studio" : "face");
  const [activeView, setActiveView] = useState<TshirtViewKey>(initialView);
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (variant !== "showcase") return;
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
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
      { threshold: 0.14 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [variant]);

  const options =
    variant === "compact" ? TSHIRT_VIEWS.filter((v) => v.key !== "studio") : TSHIRT_VIEWS;
  const activeIndex = Math.max(
    0,
    options.findIndex((v) => v.key === activeView),
  );
  const current = options[activeIndex] ?? options[0]!;

  const cycleView = (direction: -1 | 1) => {
    const nextIdx = (activeIndex + direction + options.length) % options.length;
    const nextOpt = options[nextIdx];
    if (nextOpt) setActiveView(nextOpt.key);
  };

  if (variant === "compact") {
    return (
      <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-2.5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--jeb-white)]">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 768px) 90vw, 320px"
            className="object-contain p-2 transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.03]"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)]">
            <Shirt className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            Tee-shirt JEB
          </span>
          <div className="flex gap-1" role="group" aria-label="Vue du tee-shirt">
            {options.map((opt) => {
              const isSelected = opt.key === current.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveView(opt.key)}
                  className={`min-h-[32px] cursor-pointer rounded-[var(--radius-sm)] px-2.5 text-[11px] font-bold transition ${
                    isSelected
                      ? "bg-[var(--primary)] text-[var(--jeb-white)]"
                      : "bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const progressPct = ((activeIndex + 1) / options.length) * 100;

  return (
    <div
      ref={stageRef}
      className={`overflow-hidden rounded-[var(--radius-xl)] border p-5 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 ${
        dark
          ? "border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.06)] text-[var(--jeb-white)]"
          : "border-[var(--border)] bg-[var(--jeb-white)] text-[var(--text)] shadow-[var(--shadow-md)]"
      }`}
    >
      {/* Colonne éditoriale & sélecteurs inspirés Sobebra */}
      <div className="space-y-4 lg:col-span-5">
        <Badge variant="amber">Aperçu officiel · Tee-shirt JEB 2027</Badge>
        <h3
          className="text-[length:var(--text-2xl)] font-extrabold tracking-[-0.025em]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Le tee-shirt officiel de la 1ʳᵉ édition
        </h3>
        <p
          className={`text-[length:var(--text-sm)] leading-relaxed ${
            dark ? "opacity-90" : "text-[var(--text-muted)]"
          }`}
        >
          Coton blanc avec les blasons <strong>BSFE ENSBBA</strong> et <strong>ENSBBA</strong>,
          l&apos;hélice d&apos;ADN côté face, et l&apos;inscription officielle{" "}
          <em>« Journée des Étudiants Biotechnologues — 1ʳᵉ Édition »</em> au dos. Inclus avec le
          pass unique à <strong>2 500 F CFA</strong> (tee-shirt + restauration, tailles S à XXL —
          non vendu séparément).
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Vues du tee-shirt officiel">
          {options.map((opt) => {
            const isSelected = opt.key === current.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveView(opt.key)}
                className={`min-h-[44px] cursor-pointer rounded-[var(--radius-pill)] border px-4 text-xs font-bold transition ${
                  isSelected
                    ? "border-[var(--jeb-ink-900)] bg-[#121512] text-[#E4FC56] shadow-[var(--shadow-sm)]"
                    : dark
                      ? "border-[rgba(255,255,255,0.28)] bg-transparent text-[var(--jeb-white)] hover:bg-[rgba(255,255,255,0.12)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Barre de progression verte façon Sobebra + flèches circulaires */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between gap-3">
            <p
              className={`text-xs font-semibold ${dark ? "opacity-80" : "text-[var(--text-muted)]"}`}
            >
              {current.caption}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => cycleView(-1)}
                aria-label="Vue précédente du tee-shirt"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[#121512] transition hover:border-[#121512] hover:bg-[#121512] hover:text-[#FFFFFF]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => cycleView(1)}
                aria-label="Vue suivante du tee-shirt"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[#121512] transition hover:border-[#121512] hover:bg-[#121512] hover:text-[#FFFFFF]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
          >
            <div
              className="h-full rounded-full bg-[var(--secondary)] transition-all duration-300 ease-[var(--ease-out)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Scène produit centrée avec entrée fade-down (style Sobebra) + lévitation douce & ombre au sol */}
      <div className="mt-6 grid items-center gap-4 sm:grid-cols-4 lg:col-span-7 lg:mt-0">
        <div
          className={`relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[#FFFFFF] px-4 pt-3 pb-7 transition-opacity duration-500 sm:col-span-3 ${
            inView ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Halo studio vert menthe discret derrière le tee-shirt */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full opacity-55 blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(166,236,193,0.45) 0%, rgba(228,252,86,0.16) 50%, transparent 75%)",
            }}
          />

          {/* Entrée fade-down à la Sobebra au changement de vue ou à l'apparition + flottement continu */}
          <div
            key={current.key}
            className={`relative z-10 h-full w-full ${inView ? "animate-jeb-product-enter" : ""}`}
          >
            <div className="animate-jeb-float relative h-full w-full">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-contain p-2"
              />
            </div>
          </div>

          {/* Ombre portée douce au sol synchronisée avec la lévitation */}
          <div
            aria-hidden="true"
            className="animate-jeb-shadow pointer-events-none absolute bottom-3 left-1/2 h-3.5 w-40 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(18,21,18,0.34)_0%,rgba(18,21,18,0)_72%)] blur-[2px] sm:w-48"
          />
        </div>

        {/* Miniatures rapides */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-1">
          {options.map((opt) => {
            const isSelected = opt.key === current.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveView(opt.key)}
                aria-label={`Afficher ${opt.label}`}
                className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[var(--radius-md)] border-2 bg-[#FFFFFF] transition ${
                  isSelected
                    ? "border-[var(--secondary)] shadow-[var(--shadow-sm)]"
                    : "border-[var(--border)] opacity-75 hover:opacity-100"
                }`}
              >
                <Image src={opt.src} alt="" fill sizes="140px" className="object-contain p-1.5" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
