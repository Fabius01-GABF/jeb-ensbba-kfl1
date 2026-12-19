"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "down" | "left" | "right" | "scale";
}

const HIDDEN_STYLE: Record<NonNullable<RevealProps["variant"]>, React.CSSProperties> = {
  up: {},
  down: {},
  left: { clipPath: "inset(0 18% 0 0)" },
  right: { clipPath: "inset(0 0 0 18%)" },
  scale: {},
};

const HIDDEN_CLASSES: Record<NonNullable<RevealProps["variant"]>, string> = {
  up: "translate-y-6 opacity-0",
  down: "-translate-y-6 opacity-0",
  left: "translate-y-2 scale-[0.98] opacity-0",
  right: "translate-y-2 scale-[0.98] opacity-0",
  scale: "translate-y-4 scale-[0.96] opacity-0",
};

/**
 * Révélation fluide au défilement (haut, bas, gauche/droite de part et d'autre, zoom léger).
 * Respecte strictement `prefers-reduced-motion` et reste visible sans blocage.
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
    if (rect.top < window.innerHeight * 0.94) {
      setVisible(true);
      return;
    }

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const computedStyle: React.CSSProperties = {
    ...(delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : {}),
    ...(!visible
      ? HIDDEN_STYLE[variant]
      : variant === "left" || variant === "right"
        ? { clipPath: "inset(0 0 0 0)" }
        : {}),
  };

  return (
    <div
      ref={ref}
      style={computedStyle}
      className={`min-w-0 transition-[transform,clip-path] duration-[var(--dur-slow)] ease-[var(--ease-out)] motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? "translate-y-0 scale-100 opacity-100" : HIDDEN_CLASSES[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
