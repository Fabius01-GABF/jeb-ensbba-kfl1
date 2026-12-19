"use client";

import React, { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { getCountdownState, padTwoDigits, type CountdownState } from "@/lib/dates/countdown";
import { resolveEffectiveNowMs } from "@/lib/dates/live-program";

interface CountdownProps {
  startsAtIso: string;
  endsAtIso: string;
  inverse?: boolean;
}

export function Countdown({ startsAtIso, endsAtIso, inverse = false }: CountdownProps) {
  const [state, setState] = useState<CountdownState | null>(null);

  useEffect(() => {
    const startsAtMs = Date.parse(startsAtIso);
    const endsAtMs = Date.parse(endsAtIso);

    const update = () => {
      const nowMs = resolveEffectiveNowMs(window.location.search);
      setState(getCountdownState(nowMs, startsAtMs, endsAtMs));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startsAtIso, endsAtIso]);

  if (state?.phase === "during") {
    return (
      <div className="inline-flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)] px-5 py-3.5 text-[var(--jeb-ink-900)]">
        <Badge variant="green">EN DIRECT</Badge>
        <span
          className="text-[length:var(--text-lg)] font-extrabold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          La JEB a commencé !
        </span>
      </div>
    );
  }

  if (state?.phase === "after") {
    return (
      <div className="inline-flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3.5 shadow-[var(--shadow-sm)]">
        <Badge variant="amber">1ʳᵉ édition clôturée</Badge>
        <span
          className="text-[length:var(--text-lg)] font-extrabold text-[var(--primary)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Merci d&apos;avoir fait la JEB 2027
        </span>
      </div>
    );
  }

  const blocks = [
    { label: "Jours", value: state ? padTwoDigits(state.days) : "--" },
    { label: "Heures", value: state ? padTwoDigits(state.hours) : "--" },
    { label: "Min", value: state ? padTwoDigits(state.minutes) : "--" },
    { label: "Sec", value: state ? padTwoDigits(state.seconds) : "--" },
  ];

  return (
    <div
      aria-live="off"
      aria-label="Compte à rebours jusqu'au 5 février 2027"
      className="space-y-2"
    >
      <p
        className={`text-[length:var(--text-xs)] font-bold tracking-wider uppercase ${
          inverse ? "text-[rgba(243,246,252,0.88)]" : "text-[var(--text-muted)]"
        }`}
      >
        Plus que
      </p>
      <div className="grid max-w-sm grid-cols-4 gap-2 sm:gap-3">
        {blocks.map((b) => (
          <div
            key={b.label}
            className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-2.5 shadow-[var(--shadow-sm)]"
          >
            <span
              className="text-[length:var(--text-2xl)] leading-none font-extrabold text-[var(--primary)] tabular-nums"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {b.value}
            </span>
            <span className="mt-1 text-[11px] font-semibold tracking-wide text-[var(--text-muted)] uppercase">
              {b.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
