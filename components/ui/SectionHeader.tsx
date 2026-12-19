import React from "react";

export interface SectionHeaderProps {
  number?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  inverse?: boolean;
}

export function SectionHeader({
  number,
  title,
  subtitle,
  align = "left",
  inverse = false,
}: SectionHeaderProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {number && (
        <span
          className="block text-[length:var(--text-2xl)] leading-none font-semibold"
          style={{
            fontFamily: "var(--font-script)",
            color: inverse ? "var(--jeb-amber-400)" : "var(--jeb-red-600)",
          }}
        >
          {number}
        </span>
      )}
      <h2
        className="mt-1 font-extrabold tracking-tight"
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
          className="mt-2 text-[length:var(--text-base)]"
          style={{
            color: inverse ? "rgba(255,255,255,0.84)" : "var(--text-muted)",
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
