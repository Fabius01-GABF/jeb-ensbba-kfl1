"use client";

import React, { useEffect, useRef } from "react";

interface ScrollParallaxProps {
  children: React.ReactNode;
  className?: string;
  /** Déplacement vertical maximum en pixels lorsque l'élément sort du viewport */
  offsetY?: number;
  /** Légère mise à l'échelle progressive au défilement (ex: 1.04) */
  scaleEnd?: number;
}

/**
 * Couche de parallaxe fluide pilotée par le défilement (inspirée du défilement éditorial).
 * - Utilise `requestAnimationFrame` et `transform: translate3d` directement sur la ref (0 re-render React).
 * - Respecte strictement `prefers-reduced-motion`.
 */
export function ScrollParallax({
  children,
  className = "",
  offsetY = 36,
  scaleEnd = 1.04,
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, window.scrollY / vh));
      const y = progress * offsetY;
      const scale = 1 + progress * (scaleEnd - 1);
      node.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      node.style.transform = "";
    };
  }, [offsetY, scaleEnd]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
