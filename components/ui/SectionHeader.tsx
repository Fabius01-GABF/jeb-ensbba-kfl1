import React from "react";

export interface SectionHeaderProps {
  number?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  inverse?: boolean;
}

export function SectionHeader({
  number,
  eyebrow,
  title,
  subtitle,
  align = "left",
  inverse = false,
}: SectionHeaderProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";
  const pillText = [number, eyebrow].filter(Boolean).join(" · ");

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {pillText && (
        <span
          className={`inline-flex items-center rounded-[var(--radius-pill)] border px-3 py-1 text-[length:var(--text-xs)] font-semibold tracking-tight ${
            inverse
              ? "border-[rgba(255,255,255,0.22)] bg-[rgba(255,255,255,0.08)] text-[var(--jeb-amber-400)]"
              : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
          }`}
        >
          {pillText}
        </span>
      )}
      <h2
        className="mt-3 leading-[1.08] font-bold tracking-[-0.03em]"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-2xl)",
          color: inverse ? "var(--text-inverse)" : "var(--text)",
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="mt-2.5 text-[length:var(--text-base)] leading-relaxed"
          style={{
            color: inverse ? "rgba(255,255,255,0.8)" : "var(--text-muted)",
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
