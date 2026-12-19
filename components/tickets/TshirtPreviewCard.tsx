"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Shirt } from "lucide-react";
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
  {
    key: "studio",
    label: "Vue studio",
    src: "/images/tshirt/jeb-tshirt-studio.jpg",
    alt: "Rendu studio 3D du tee-shirt officiel JEB 2027",
    caption: "Rendu studio 3D du tee-shirt officiel blanc",
  },
];

interface TshirtPreviewCardProps {
  variant?: "compact" | "showcase";
  defaultView?: TshirtViewKey;
  dark?: boolean;
}

export function TshirtPreviewCard({
  variant = "compact",
  defaultView = "face",
  dark = false,
}: TshirtPreviewCardProps) {
  const [activeView, setActiveView] = useState<TshirtViewKey>(defaultView);

  const options =
    variant === "compact" ? TSHIRT_VIEWS.filter((v) => v.key !== "studio") : TSHIRT_VIEWS;
  const current = TSHIRT_VIEWS.find((v) => v.key === activeView) ?? TSHIRT_VIEWS[0]!;

  if (variant === "compact") {
    return (
      <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-2.5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--jeb-white)]">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 768px) 90vw, 320px"
            className="object-contain p-2"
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
                  className={`min-h-[32px] rounded-[var(--radius-sm)] px-2.5 text-[11px] font-bold transition ${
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

  return (
    <div
      className={`grid items-center gap-6 rounded-[var(--radius-lg)] border p-5 sm:p-7 lg:grid-cols-12 ${
        dark
          ? "border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.06)] text-[var(--jeb-white)]"
          : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] shadow-[var(--shadow-sm)]"
      }`}
    >
      <div className="space-y-4 lg:col-span-5">
        <Badge variant="amber">Aperçu officiel · Tee-shirt JEB 2027</Badge>
        <h3
          className="text-[length:var(--text-2xl)] font-extrabold"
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
          <em>« Journée des Étudiants Biotechnologues — 1ʳᵉ Édition »</em> au dos. Inclus dans le
          Pack JEB ou disponible seul (S à XXL).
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
                className={`min-h-[44px] rounded-[var(--radius-pill)] border px-4 text-xs font-bold transition ${
                  isSelected
                    ? "border-[var(--jeb-amber-400)] bg-[var(--jeb-amber-400)] text-[var(--jeb-ink-900)]"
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

        <p className={`text-xs font-semibold ${dark ? "opacity-80" : "text-[var(--text-muted)]"}`}>
          {current.caption}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-md)] bg-[var(--jeb-white)] sm:col-span-2">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 480px"
            className="object-contain p-3"
          />
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-1">
          {options.map((opt) => {
            const isSelected = opt.key === current.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveView(opt.key)}
                aria-label={`Afficher ${opt.label}`}
                className={`relative aspect-[4/3] overflow-hidden rounded-[var(--radius-sm)] border-2 bg-[var(--jeb-white)] transition ${
                  isSelected
                    ? "border-[var(--jeb-amber-400)]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <Image src={opt.src} alt="" fill sizes="140px" className="object-contain p-1" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
