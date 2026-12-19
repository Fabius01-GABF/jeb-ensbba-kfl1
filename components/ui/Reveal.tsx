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
  left: { clipPath: "inset(0 10% 0 0)" },
  right: { clipPath: "inset(0 0 0 10%)" },
  scale: {},
  curtain: { clipPath: "inset(0 0 12% 0)" },
  deck: { clipPath: "inset(6% 0 0 0 round 20px)" },
};

const HIDDEN_CLASSES: Record<NonNullable<RevealProps["variant"]>, string> = {
  up: "translate-y-4 opacity-0",
  down: "-translate-y-4 opacity-0",
  left: "translate-y-2 scale-[0.99] opacity-0",
  right: "translate-y-2 scale-[0.99] opacity-0",
  scale: "translate-y-3 scale-[0.97] opacity-0",
  curtain: "translate-y-3 opacity-0",
  deck: "translate-y-5 scale-[0.97] opacity-0",
};

/**
 * Révélation rapide et fluide au défilement (déclenchée dès l'approche du viewport,
 * sans masquer le contenu sur mobile). Respecte strictement `prefers-reduced-motion`.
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
    if (rect.top < window.innerHeight + 60) {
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
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const effectiveDelay = Math.min(delayMs, 140);

  const computedStyle: React.CSSProperties = {
    ...(visible && effectiveDelay > 0 ? { transitionDelay: `${effectiveDelay}ms` } : {}),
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
      className={`min-w-0 transition-[opacity,transform,clip-path] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? "translate-y-0 scale-100 opacity-100" : HIDDEN_CLASSES[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
