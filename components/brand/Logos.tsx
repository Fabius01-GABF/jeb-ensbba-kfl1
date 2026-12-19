import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
}

/**
 * Logo principal JEB 2027 (provisoire vectoriel basé sur la charte ADN/vagues).
 */
export function JebLogo({ className = "h-8 w-auto min-[360px]:h-9" }: LogoProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 min-[360px]:gap-2.5">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="12" fill="var(--jeb-blue-700)" />
        <path
          d="M13 10C13 15 27 15 27 20C27 25 13 25 13 30"
          stroke="var(--jeb-white)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M27 10C27 15 13 15 13 20C13 25 27 25 27 30"
          stroke="var(--jeb-amber-400)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line x1="16" y1="13" x2="24" y2="13" stroke="var(--jeb-white)" strokeWidth="1.75" />
        <line x1="16" y1="27" x2="24" y2="27" stroke="var(--jeb-white)" strokeWidth="1.75" />
      </svg>
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className="text-[1rem] font-bold tracking-tight min-[360px]:text-[1.125rem]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          JEB <span style={{ color: "var(--jeb-red-600)" }}>2027</span>
        </span>
        <span className="truncate text-[10px] font-medium opacity-75 min-[360px]:text-[11px]">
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
