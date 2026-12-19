"use client";

import React, { useEffect, useRef, useState } from "react";

const LEAD = "On y va ?";
const ACCENT = "J'y serai.";
const TOTAL_LEN = LEAD.length + 1 + ACCENT.length;

/**
 * Animation de saisie progressive (machine à écrire) pour « On y va ? J'y serai. ».
 * - Réserve l'espace exact du texte pour éviter tout saut de mise en page.
 * - Déclenchée à l'approche du viewport et rejouée en boucle douce.
 * - Respecte strictement `prefers-reduced-motion`.
 */
export function ClotureTypewriter() {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(false);
  const [count, setCount] = useState(TOTAL_LEN);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    setReducedMotion(prefersReduced);
    if (prefersReduced) {
      setCount(TOTAL_LEN);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setActive(true);
      setCount(0);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(true);
            setCount(0);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px 40px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !active) return;

    let timer: number;
    if (count < TOTAL_LEN) {
      const delay = count === LEAD.length ? 260 : 72;
      timer = window.setTimeout(() => setCount((c) => c + 1), delay);
    } else {
      timer = window.setTimeout(() => setCount(0), 2800);
    }

    return () => window.clearTimeout(timer);
  }, [active, count, reducedMotion]);

  const leadShown = LEAD.slice(0, Math.min(count, LEAD.length));
  const accentCount = Math.max(0, count - LEAD.length - 1);
  const accentShown = ACCENT.slice(0, accentCount);

  return (
    <p
      ref={containerRef}
      className="relative text-[length:var(--text-3xl)] leading-tight font-extrabold text-[#121512]"
      style={{ fontFamily: "var(--font-display)" }}
    >
      {/* Réservation de hauteur sans saut de mise en page */}
      <span className="invisible select-none" aria-hidden="true">
        {LEAD}{" "}
        <span className="font-semibold" style={{ fontFamily: "var(--font-script)" }}>
          {ACCENT}
        </span>
      </span>

      {/* Texte complet accessible aux lecteurs d'écran */}
      <span className="sr-only">
        {LEAD} {ACCENT}
      </span>

      {/* Rendu animé visible */}
      <span
        aria-hidden="true"
        className="absolute inset-0 flex flex-wrap items-baseline justify-center gap-x-2"
      >
        <span>{leadShown}</span>
        {accentCount > 0 && (
          <span
            className="font-semibold text-[var(--secondary)]"
            style={{ fontFamily: "var(--font-script)" }}
          >
            {accentShown}
          </span>
        )}
        {!reducedMotion && (
          <span className="inline-block h-[0.85em] w-[2.5px] translate-y-[0.08em] animate-pulse rounded-full bg-[var(--secondary)]" />
        )}
      </span>
    </p>
  );
}
