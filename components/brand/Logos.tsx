import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  inverse?: boolean;
}

/**
 * Logo principal JEB 2027 — duo officiel ENSBBA & BSFE ENSBBA + marque JEB²⁷.
 */
export function JebLogo({
  className = "h-7 w-7 min-[360px]:h-8 min-[360px]:w-8 sm:h-9 sm:w-9",
  inverse = false,
}: LogoProps) {
  return (
    <span className="flex max-w-full min-w-0 items-center gap-2 min-[360px]:gap-2.5">
      <span className="flex shrink-0 items-center gap-1 min-[360px]:gap-1.5">
        <span
          className={`relative flex ${className} shrink-0 items-center justify-center overflow-hidden rounded-[9px] border bg-[#FFFFFF] p-0.5 shadow-[0_4px_12px_-3px_rgba(18,21,18,0.16)] sm:rounded-[11px] ${
            inverse ? "border-[rgba(255,255,255,0.25)]" : "border-[rgba(18,21,18,0.06)]"
          }`}
        >
          <Image
            src="/brand/ensbba.jpg"
            alt="Logo ENSBBA"
            width={40}
            height={40}
            priority
            className="h-full w-full object-contain"
          />
        </span>
        <span
          className={`relative flex ${className} shrink-0 items-center justify-center overflow-hidden rounded-[9px] border bg-[#FFFFFF] p-0.5 shadow-[0_4px_12px_-3px_rgba(18,21,18,0.16)] sm:rounded-[11px] ${
            inverse ? "border-[rgba(255,255,255,0.25)]" : "border-[rgba(18,21,18,0.06)]"
          }`}
        >
          <Image
            src="/brand/bsfe.jpg"
            alt="Logo BSFE ENSBBA"
            width={40}
            height={40}
            priority
            className="h-full w-full object-contain"
          />
        </span>
      </span>

      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`truncate pt-1 text-[0.95rem] font-extrabold tracking-[-0.03em] min-[360px]:text-[1.125rem] sm:text-[1.2rem] ${
            inverse ? "text-[#FFFFFF]" : "text-[#1B365D]"
          }`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          JEB
          <sup
            className="relative -top-1.5 ml-0.5 text-[0.64em] font-extrabold tracking-tight"
            style={{ color: inverse ? "#E4FC56" : "#15803D" }}
          >
            2027
          </sup>
        </span>
        <span
          className={`truncate text-[10px] font-medium min-[360px]:text-[11px] ${
            inverse ? "text-[rgba(255,255,255,0.72)]" : "text-[var(--text-muted)]"
          }`}
        >
          ENSBBA · Dassa-Zoumè
        </span>
      </span>
    </span>
  );
}

interface PartnerPlaceholderProps {
  org: "ENSBBA" | "BSFE" | "UNSTIM";
  tone?: "light" | "dark";
}

const ORG_LABELS: Record<
  PartnerPlaceholderProps["org"],
  { title: string; subtitle: string; src: string; alt: string }
> = {
  ENSBBA: {
    title: "ENSBBA",
    subtitle: "Dassa-Zoumè",
    src: "/brand/ensbba.jpg",
    alt: "Logo officiel de l'ENSBBA Dassa-Zoumè",
  },
  BSFE: {
    title: "BSFE ENSBBA",
    subtitle: "Bureau des étudiants",
    src: "/brand/bsfe.jpg",
    alt: "Logo officiel du BSFE ENSBBA",
  },
  UNSTIM: {
    title: "UNSTIM",
    subtitle: "Abomey",
    src: "/brand/unstim.png",
    alt: "Logo officiel de l'UNSTIM Abomey",
  },
};

/**
 * Badge institutionnel affichant le logo officiel (ENSBBA, BSFE ENSBBA, UNSTIM).
 */
export function InstitutionalLogoPlaceholder({ org, tone = "dark" }: PartnerPlaceholderProps) {
  const info = ORG_LABELS[org];
  const isLightOnDark = tone === "dark";

  return (
    <div
      className="inline-flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-md)] border px-3 py-1.5"
      style={{
        borderColor: isLightOnDark ? "rgba(255,255,255,0.24)" : "var(--border)",
        backgroundColor: isLightOnDark ? "rgba(255,255,255,0.08)" : "var(--bg-elevated)",
        color: isLightOnDark ? "var(--text-inverse)" : "var(--text)",
      }}
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--jeb-white)] p-0.5 shadow-[var(--shadow-sm)]">
        <Image
          src={info.src}
          alt={info.alt}
          width={36}
          height={36}
          className="h-full w-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-xs font-bold tracking-wide">{info.title}</span>
        <span className="text-[11px] opacity-80">{info.subtitle}</span>
      </span>
    </div>
  );
}
