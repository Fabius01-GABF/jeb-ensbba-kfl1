import React from "react";

interface LogoProps {
  className?: string;
}

/**
 * Logo principal JEB 2027 (provisoire vectoriel basé sur la charte ADN/vagues).
 */
export function JebLogo({ className = "h-9 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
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
      <span className="flex flex-col leading-none">
        <span
          className="font-bold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem" }}
        >
          JEB <span style={{ color: "var(--jeb-red-600)" }}>2027</span>
        </span>
        <span className="text-[11px] font-medium opacity-75">ENSBBA · Dassa-Zoumè</span>
      </span>
    </span>
  );
}

interface PartnerPlaceholderProps {
  org: "ENSBBA" | "BSFE" | "UNSTIM";
  tone?: "light" | "dark";
}

const ORG_LABELS: Record<PartnerPlaceholderProps["org"], { title: string; subtitle: string }> = {
  ENSBBA: { title: "ENSBBA", subtitle: "Logo à intégrer" },
  BSFE: { title: "BSFE", subtitle: "Logo à intégrer" },
  UNSTIM: { title: "UNSTIM", subtitle: "Logo à intégrer" },
};

/**
 * Emplacement placeholder dédié aux logos institutionnels officiels (ENSBBA, BSFE, UNSTIM)
 * en attendant les fichiers vectoriels/HD définitifs.
 */
export function InstitutionalLogoPlaceholder({ org, tone = "dark" }: PartnerPlaceholderProps) {
  const info = ORG_LABELS[org];
  const isLightOnDark = tone === "dark";

  return (
    <div
      role="img"
      aria-label={`Emplacement réservé pour le logo ${info.title}`}
      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-md)] border border-dashed px-3.5 py-2"
      style={{
        borderColor: isLightOnDark ? "rgba(255,255,255,0.35)" : "var(--border)",
        backgroundColor: isLightOnDark ? "rgba(255,255,255,0.06)" : "var(--bg-elevated)",
        color: isLightOnDark ? "var(--text-inverse)" : "var(--text)",
      }}
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[11px] font-bold"
        style={{
          backgroundColor: isLightOnDark ? "rgba(255,255,255,0.14)" : "var(--jeb-blue-100)",
          color: isLightOnDark ? "var(--jeb-white)" : "var(--jeb-blue-700)",
        }}
        aria-hidden="true"
      >
        {info.title.slice(0, 2)}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-xs font-bold tracking-wide">{info.title}</span>
        <span className="text-[11px] opacity-75">{info.subtitle}</span>
      </span>
    </div>
  );
}
