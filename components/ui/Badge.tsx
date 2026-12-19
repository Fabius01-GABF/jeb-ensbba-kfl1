import React from "react";

export type BadgeVariant = "red" | "green" | "amber" | "neutral" | "blue";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  red: "bg-[var(--jeb-red-600)] text-[var(--jeb-white)]",
  green: "bg-[var(--jeb-green-700)] text-[var(--jeb-white)]",
  amber: "bg-[var(--jeb-amber-400)] text-[var(--jeb-ink-900)]",
  neutral: "bg-[var(--jeb-blue-100)] text-[var(--jeb-ink-600)] border border-[var(--border)]",
  blue: "bg-[var(--jeb-blue-700)] text-[var(--jeb-white)]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "neutral", className = "", children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] px-3 py-1 text-[length:var(--text-xs)] font-bold tracking-wider uppercase ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
