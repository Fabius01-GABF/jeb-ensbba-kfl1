import React from "react";
import Image from "next/image";

interface WaveDividerProps {
  fill?: string;
  flip?: boolean;
  className?: string;
}

export function WaveDivider({
  fill = "var(--bg)",
  flip = false,
  className = "",
}: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none ${flip ? "rotate-180" : ""} ${className}`}
    >
      <svg
        viewBox="0 0 1440 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block h-8 w-full sm:h-12"
      >
        <path d="M0 36C240 72 480 0 720 36C960 72 1200 12 1440 36V72H0V36Z" fill={fill} />
      </svg>
    </div>
  );
}

export function DnaHelixDecor({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M30 10C30 50 90 50 90 90C90 130 30 130 30 170C30 210 90 210 90 250C90 290 30 290 30 310"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path
        d="M90 10C90 50 30 50 30 90C30 130 90 130 90 170C90 210 30 210 30 250C30 290 90 290 90 310"
        stroke="var(--jeb-green-500)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.28"
      />
      {[30, 70, 110, 150, 190, 230, 270].map((y) => (
        <line
          key={y}
          x1="40"
          y1={y}
          x2="80"
          y2={y}
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity="0.2"
        />
      ))}
    </svg>
  );
}

export function HexGridDecor({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <polygon
        points="55,15 85,32 85,66 55,83 25,66 25,32"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.18"
      />
      <polygon
        points="115,49 145,66 145,100 115,117 85,100 85,66"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.24"
      />
      <polygon
        points="175,15 205,32 205,66 175,83 145,66 145,32"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.14"
      />
      <polygon
        points="55,83 85,100 85,134 55,151 25,134 25,100"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.14"
      />
    </svg>
  );
}

/**
 * Carte visuelle 3D JEB 2027 pour le Hero : hélice d'ADN et les 5 filières.
 */
export function HeroBiotechIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[var(--radius-xl)] border border-[rgba(255,255,255,0.22)] bg-[var(--jeb-white)] shadow-[var(--shadow-lg)]">
      <Image
        src="/images/hero-biotech-card.jpg"
        alt="Illustration 3D JEB 2027 : hélice d'ADN, filières BM, BP, GBA, GBB, DN et dates 5–6 février 2027 à l'ENSBBA Dassa-Zoumè"
        width={940}
        height={785}
        priority
        sizes="(max-width: 1024px) 92vw, 448px"
        className="block h-auto w-full"
      />
    </div>
  );
}

/**
 * Motifs biotechnologiques subtils en arrière-plan sur l'ensemble du site
 * (double hélice ADN, cycles moléculaires hexagonaux, cellules, verrerie de labo).
 */
export function BiotechBackgroundMotifs() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="jeb-biotech-bg-pattern"
            width="280"
            height="280"
            patternUnits="userSpaceOnUse"
          >
            {/* Double hélice ADN */}
            <path
              d="M36 22C36 46 68 46 68 70C68 94 36 94 36 118C36 142 68 142 68 166"
              fill="none"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.11"
            />
            <path
              d="M68 22C68 46 36 46 36 70C36 94 68 94 68 118C68 142 36 142 36 166"
              fill="none"
              stroke="var(--jeb-green-700)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.1"
            />
            <line
              x1="42"
              y1="46"
              x2="62"
              y2="46"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.2"
              strokeDasharray="2 3"
              opacity="0.1"
            />
            <line
              x1="42"
              y1="94"
              x2="62"
              y2="94"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.2"
              strokeDasharray="2 3"
              opacity="0.1"
            />
            <line
              x1="42"
              y1="142"
              x2="62"
              y2="142"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.2"
              strokeDasharray="2 3"
              opacity="0.1"
            />

            {/* Cycles moléculaires hexagonaux */}
            <polygon
              points="190,34 214,48 214,76 190,90 166,76 166,48"
              fill="none"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.4"
              opacity="0.1"
            />
            <polygon
              points="214,76 238,90 238,118 214,132 190,118 190,90"
              fill="none"
              stroke="var(--jeb-green-700)"
              strokeWidth="1.4"
              opacity="0.09"
            />
            <circle cx="190" cy="34" r="3" fill="var(--jeb-amber-400)" opacity="0.22" />
            <circle cx="238" cy="118" r="3" fill="var(--jeb-blue-700)" opacity="0.18" />

            {/* Cellule / boîte de Petri */}
            <circle
              cx="96"
              cy="224"
              r="28"
              fill="none"
              stroke="var(--jeb-green-700)"
              strokeWidth="1.4"
              opacity="0.1"
            />
            <circle
              cx="96"
              cy="224"
              r="11"
              fill="none"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.2"
              opacity="0.1"
            />
            <circle cx="108" cy="214" r="3.5" fill="var(--jeb-green-500)" opacity="0.14" />

            {/* Erlenmeyer / fiole de laboratoire stylisée */}
            <path
              d="M214 186H230M218 186V202L204 234C202 238 205 242 210 242H234C239 242 242 238 240 234L226 202V186"
              fill="none"
              stroke="var(--jeb-blue-700)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.11"
            />
            <line
              x1="210"
              y1="226"
              x2="234"
              y2="226"
              stroke="var(--jeb-amber-400)"
              strokeWidth="1.4"
              opacity="0.16"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#jeb-biotech-bg-pattern)" />
      </svg>
    </div>
  );
}
