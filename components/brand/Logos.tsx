import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  inverse?: boolean;
}

/**
 * Logo principal JEB 2027 — emblème cellulaire géométrique 4 pétales & ADN.
 */
export function JebLogo({
  className = "h-8 w-8 min-[360px]:h-9 min-[360px]:w-9",
  inverse = false,
}: LogoProps) {
  return (
    <span className="flex max-w-full min-w-0 items-center gap-2 min-[360px]:gap-2.5">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={inverse ? "rgba(255,255,255,0.1)" : "#121512"}
          stroke={inverse ? "rgba(228,252,86,0.35)" : "rgba(18,21,18,0.12)"}
          strokeWidth="1"
        />
        {/* 4 pétales cellulaires orientés en losange */}
        <path d="M20 7.5C22.8 11.2 22.8 15.6 20 19.2C17.2 15.6 17.2 11.2 20 7.5Z" fill="#E4FC56" />
        <path
          d="M20 20.8C22.8 24.4 22.8 28.8 20 32.5C17.2 28.8 17.2 24.4 20 20.8Z"
          fill="#22B463"
        />
        <path d="M7.5 20C11.2 17.2 15.6 17.2 19.2 20C15.6 22.8 11.2 22.8 7.5 20Z" fill="#5CD490" />
        <path
          d="M20.8 20C24.4 17.2 28.8 17.2 32.5 20C28.8 22.8 24.4 22.8 20.8 20Z"
          fill="#E4FC56"
        />
        <circle cx="20" cy="20" r="2.2" fill="#FFFFFF" />
      </svg>
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`truncate text-[0.95rem] font-bold tracking-[-0.03em] min-[360px]:text-[1.125rem] ${
            inverse ? "text-[#FFFFFF]" : "text-[var(--text)]"
          }`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          JEB{" "}
          <span className="font-bold" style={{ color: inverse ? "#E4FC56" : "var(--secondary)" }}>
            2027
          </span>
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
