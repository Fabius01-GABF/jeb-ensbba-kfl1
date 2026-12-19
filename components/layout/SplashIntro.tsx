"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

const HOLD_MS = 1900;
const EXIT_MS = 520;

/**
 * Écran d'ouverture animé affichant les logos officiels de l'ENSBBA et du BSFE ENSBBA
 * à l'entrée du site avant de dévoiler la page.
 * - S'exécute une seule fois au chargement initial (persiste lors de la navigation interne Next.js).
 * - Respecte `prefers-reduced-motion` (désactivé automatiquement).
 * - Un clic/appui permet de passer immédiatement sans bloquer le parcours clavier.
 */
export function SplashIntro() {
  const [phase, setPhase] = useState<"visible" | "exiting" | "done">("visible");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPhase("done");
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, HOLD_MS);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, HOLD_MS + EXIT_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  const dismiss = () => {
    if (phase === "exiting") return;
    setPhase("exiting");
    window.setTimeout(() => setPhase("done"), EXIT_MS);
  };

  return (
    <div
      role="presentation"
      onClick={dismiss}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#FFFFFF] px-6 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "exiting" ? "pointer-events-none scale-[1.03] opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Halo ambiant biotech discret */}
      <div
        aria-hidden="true"
        className="animate-jeb-splash-ring pointer-events-none absolute h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(34,180,99,0.20)_0%,rgba(228,252,86,0.12)_45%,rgba(255,255,255,0)_72%)] sm:h-[460px] sm:w-[460px]"
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Duo de logos officiels ENSBBA × BSFE */}
        <div className="flex items-center gap-4 sm:gap-7">
          <div className="animate-jeb-splash-left flex flex-col items-center gap-2">
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[24px] border border-[rgba(21,122,66,0.16)] bg-[#FFFFFF] p-2.5 shadow-[0_18px_40px_-18px_rgba(18,21,18,0.28)] sm:h-28 sm:w-28">
              <Image
                src="/brand/ensbba.jpg"
                alt="Logo officiel de l'ENSBBA Dassa-Zoumè"
                width={112}
                height={112}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-[11px] font-bold tracking-[0.14em] text-[#157A42] uppercase">
              ENSBBA
            </span>
          </div>

          <span
            aria-hidden="true"
            className="animate-jeb-splash-caption mb-5 text-2xl font-light text-[#929D97] select-none sm:text-3xl"
          >
            ×
          </span>

          <div className="animate-jeb-splash-right flex flex-col items-center gap-2">
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[24px] border border-[rgba(21,122,66,0.16)] bg-[#FFFFFF] p-2.5 shadow-[0_18px_40px_-18px_rgba(18,21,18,0.28)] sm:h-28 sm:w-28">
              <Image
                src="/brand/bsfe.jpg"
                alt="Logo officiel du BSFE ENSBBA"
                width={112}
                height={112}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-[11px] font-bold tracking-[0.14em] text-[#157A42] uppercase">
              BSFE
            </span>
          </div>
        </div>

        {/* Titre court & barre de progression */}
        <div className="animate-jeb-splash-caption mt-7 flex flex-col items-center text-center">
          <p
            className="text-xl font-bold tracking-[-0.03em] text-[#121512] sm:text-2xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            JEB <span className="text-[#157A42]">2027</span>
          </p>
          <p className="mt-1 text-xs font-medium text-[#4A554E] sm:text-sm">
            Journée des Étudiants Biotechnologues · Dassa-Zoumè
          </p>
        </div>

        <div
          aria-hidden="true"
          className="mt-6 h-[3px] w-44 overflow-hidden rounded-full bg-[#E8F1EC] sm:w-56"
        >
          <div className="animate-jeb-splash-bar h-full w-full origin-left bg-gradient-to-r from-[#157A42] via-[#22B463] to-[#E4FC56]" />
        </div>
      </div>
    </div>
  );
}
