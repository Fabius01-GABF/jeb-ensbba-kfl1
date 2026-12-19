"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";

const TEMPLATES = [
  {
    id: "royal",
    label: "Royal",
    bg: "linear-gradient(155deg, #F3F6FC 0%, #E3EAFB 65%, #1B3FB8 65.5%)",
    fg: "#0E1330",
    scriptColor: "#D42B2B",
    badgeBg: "#1B3FB8",
    badgeFg: "#FFFFFF",
    role: "Étudiant · BM",
  },
  {
    id: "science",
    label: "Science",
    bg: "linear-gradient(155deg, #1F7A3A 0%, #0E4A22 100%)",
    fg: "#FFFFFF",
    scriptColor: "#F5B83D",
    badgeBg: "#FFFFFF",
    badgeFg: "#1F7A3A",
    role: "Étudiante · DN",
  },
  {
    id: "nuit",
    label: "Nuit",
    bg: "linear-gradient(155deg, #070F3A 0%, #0B1B5C 100%)",
    fg: "#FFFFFF",
    scriptColor: "#F5B83D",
    badgeBg: "#F5B83D",
    badgeFg: "#0E1330",
    role: "Invité · UNSTIM",
  },
  {
    id: "filiere",
    label: "Filière",
    bg: "linear-gradient(155deg, #7B3FE4 0%, #4E22A8 100%)",
    fg: "#FFFFFF",
    scriptColor: "#F5B83D",
    badgeBg: "#FFFFFF",
    badgeFg: "#4E22A8",
    role: "Étudiant · BP",
  },
] as const;

export function JysPreviewTeaser() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TEMPLATES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const current = TEMPLATES[activeIndex] ?? TEMPLATES[0];

  return (
    <div className="min-w-0 space-y-4">
      <div
        className="relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] p-4 shadow-[var(--shadow-lg)] transition-all duration-[var(--dur)] sm:p-5"
        style={{ background: current.bg, color: current.fg }}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold tracking-wider uppercase">
          <span className="truncate">JEB 2027 · 1ʳᵉ édition</span>
          <span
            className="shrink-0 rounded-full px-2.5 py-0.5"
            style={{ backgroundColor: current.badgeBg, color: current.badgeFg }}
          >
            {current.label}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3 sm:mt-5 sm:gap-4">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed sm:h-24 sm:w-24"
            style={{
              borderColor:
                current.fg === "#FFFFFF" ? "rgba(255,255,255,0.45)" : "rgba(27,63,184,0.35)",
              backgroundColor:
                current.fg === "#FFFFFF" ? "rgba(255,255,255,0.12)" : "rgba(27,63,184,0.08)",
            }}
            aria-hidden="true"
          >
            <Sparkles className="h-7 w-7 opacity-80 sm:h-8 sm:w-8" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide uppercase opacity-80">Je suis</p>
            <p
              className="truncate text-lg leading-tight font-extrabold sm:text-xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Aïcha Bello
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold opacity-85">{current.role}</p>
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between gap-2 sm:mt-8">
          <div className="min-w-0">
            <p
              className="text-2xl leading-none font-semibold sm:text-3xl"
              style={{ fontFamily: "var(--font-script)", color: current.scriptColor }}
            >
              J&apos;y serai !
            </p>
            <p className="mt-1.5 text-[10px] font-bold opacity-85 sm:text-[11px]">
              5 &amp; 6 fév. 2027 · ENSBBA Dassa-Zoumè
            </p>
          </div>
          <span className="shrink-0 text-[10px] font-extrabold opacity-90 sm:text-[11px]">
            #JeSeraiALaJEB
          </span>
        </div>
      </div>

      <div
        className="flex flex-wrap justify-center gap-2"
        role="group"
        aria-label="Aperçu des gabarits"
      >
        {TEMPLATES.map((tpl, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-pressed={selected}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-bold transition ${
                selected
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
              }`}
            >
              {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{tpl.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
