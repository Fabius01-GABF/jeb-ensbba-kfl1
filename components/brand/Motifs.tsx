import React from "react";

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
 * Illustration vectorielle légère pour le Hero (remplace une photo lourde).
 */
export function HeroBiotechIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg
        viewBox="0 0 420 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Illustration scientifique JEB 2027 : hélice d'ADN, cellules et cinq filières"
        className="h-auto w-full drop-shadow-[0_18px_36px_rgba(11,27,92,0.14)]"
      >
        {/* Carte fond */}
        <rect
          x="16"
          y="16"
          width="388"
          height="328"
          rx="32"
          fill="#FFFFFF"
          stroke="#D9DFF0"
          strokeWidth="2"
        />
        {/* Vague bleue façon flyer */}
        <path
          d="M18 228C98 192 178 264 258 228C318 200 368 214 402 232V312C402 328.569 388.569 342 372 342H48C31.4315 342 18 328.569 18 312V228Z"
          fill="#1B3FB8"
        />
        <path
          d="M18 262C112 232 192 288 286 254C334 236 374 246 402 260V312C402 328.569 388.569 342 372 342H48C31.4315 342 18 328.569 18 312V262Z"
          fill="#0B1B5C"
        />

        {/* Hélice ADN centrale */}
        <path
          d="M135 56C135 96 205 96 205 136C205 176 135 176 135 216C135 256 205 256 205 296"
          stroke="#1B3FB8"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M205 56C205 96 135 96 135 136C135 176 205 176 205 216C205 256 135 256 135 296"
          stroke="#1F7A3A"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {[76, 116, 156, 196, 236, 276].map((y) => (
          <line
            key={y}
            x1="146"
            y1={y}
            x2="194"
            y2={y}
            stroke="#AEB5CE"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}

        {/* Badges 5 filières */}
        <g>
          <circle cx="298" cy="86" r="24" fill="#D42B2B" />
          <text
            x="298"
            y="91"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            BM
          </text>
        </g>
        <g>
          <circle cx="348" cy="134" r="22" fill="#7B3FE4" />
          <text
            x="348"
            y="139"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            BP
          </text>
        </g>
        <g>
          <circle cx="272" cy="152" r="22" fill="#1B3FB8" />
          <text
            x="272"
            y="157"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            GBA
          </text>
        </g>
        <g>
          <circle cx="326" cy="196" r="22" fill="#E07B12" />
          <text
            x="326"
            y="201"
            textAnchor="middle"
            fill="#0E1330"
            fontSize="11"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            GBB
          </text>
        </g>
        <g>
          <circle cx="72" cy="112" r="24" fill="#1F7A3A" />
          <text
            x="72"
            y="117"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            DN
          </text>
        </g>

        {/* Cartouche bas */}
        <rect x="44" y="284" width="176" height="36" rx="18" fill="#F5B83D" />
        <text
          x="132"
          y="307"
          textAnchor="middle"
          fill="#0E1330"
          fontSize="13"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          5–6 FÉVRIER 2027
        </text>
        <text
          x="304"
          y="307"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="13"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          ENSBBA · DASSA
        </text>
      </svg>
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
