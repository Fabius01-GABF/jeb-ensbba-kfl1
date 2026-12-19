"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "down" | "left" | "right" | "scale" | "curtain" | "deck";
}

const HIDDEN_STYLE: Record<NonNullable<RevealProps["variant"]>, React.CSSProperties> = {
  up: {},
  down: {},
  left: { clipPath: "inset(0 22% 0 0)" },
  right: { clipPath: "inset(0 0 0 22%)" },
  scale: {},
  curtain: { clipPath: "inset(0 0 32% 0)" },
  deck: { clipPath: "inset(14% 0 0 0 round 20px)" },
};

const HIDDEN_CLASSES: Record<NonNullable<RevealProps["variant"]>, string> = {
  up: "translate-y-10 opacity-0",
  down: "-translate-y-10 opacity-0",
  left: "translate-y-4 scale-[0.97] opacity-0",
  right: "translate-y-4 scale-[0.97] opacity-0",
  scale: "translate-y-8 scale-[0.93] opacity-0",
  curtain: "translate-y-8 opacity-0",
  deck: "translate-y-12 scale-[0.94] opacity-0",
};

/**
 * Révélation fluide au défilement inspirée d'un défilement éditorial :
 * fondu d'opacité + translation verticale + léger zoom/rideau en cascade.
 * Respecte strictement `prefers-reduced-motion` et ne déborde jamais horizontalement.
 */
export function Reveal({ children, className = "", delayMs = 0, variant = "up" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setVisible(true);
      return;
    }

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          } else if (entry.boundingClientRect.top > window.innerHeight) {
            // Permet de rejouer l'animation si l'utilisateur remonte puis redescend
            setVisible(false);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const computedStyle: React.CSSProperties = {
    ...(visible && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : {}),
    ...(!visible
      ? HIDDEN_STYLE[variant]
      : variant === "left" || variant === "right" || variant === "curtain" || variant === "deck"
        ? { clipPath: "inset(0 0 0 0)" }
        : {}),
  };

  return (
    <div
      ref={ref}
      style={computedStyle}
      className={`min-w-0 transition-[opacity,transform,clip-path] duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? "translate-y-0 scale-100 opacity-100" : HIDDEN_CLASSES[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
