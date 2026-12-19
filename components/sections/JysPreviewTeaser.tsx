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
    <div className="space-y-4">
      <div
        className="relative mx-auto aspect-square max-w-[320px] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] p-5 shadow-[var(--shadow-lg)] transition-all duration-[var(--dur)]"
        style={{ background: current.bg, color: current.fg }}
      >
        <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider uppercase">
          <span>JEB 2027 · 1ʳᵉ édition</span>
          <span
            className="rounded-full px-2.5 py-0.5"
            style={{ backgroundColor: current.badgeBg, color: current.badgeFg }}
          >
            {current.label}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <div
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed"
            style={{
              borderColor:
                current.fg === "#FFFFFF" ? "rgba(255,255,255,0.45)" : "rgba(27,63,184,0.35)",
              backgroundColor:
                current.fg === "#FFFFFF" ? "rgba(255,255,255,0.12)" : "rgba(27,63,184,0.08)",
            }}
            aria-hidden="true"
          >
            <Sparkles className="h-8 w-8 opacity-80" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide uppercase opacity-80">Je suis</p>
            <p
              className="text-xl leading-tight font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Aïcha Bello
            </p>
            <p className="mt-0.5 text-xs font-semibold opacity-85">{current.role}</p>
          </div>
        </div>

        <div className="mt-8 flex items-end justify-between">
          <div>
            <p
              className="text-3xl leading-none font-semibold"
              style={{ fontFamily: "var(--font-script)", color: current.scriptColor }}
            >
              J&apos;y serai !
            </p>
            <p className="mt-1.5 text-[11px] font-bold opacity-85">
              5 &amp; 6 fév. 2027 · ENSBBA Dassa-Zoumè
            </p>
          </div>
          <span className="text-[11px] font-extrabold opacity-90">#JeSeraiALaJEB</span>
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
