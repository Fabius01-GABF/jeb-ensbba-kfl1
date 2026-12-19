"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Calendar, Clock, Radio, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { EventDayView, ProgramItemView } from "@/lib/data/public-content";
import {
  getProgramNowAndNext,
  resolveEffectiveNowMs,
  type LiveProgramSnapshot,
} from "@/lib/dates/live-program";

interface EventLiveBannerProps {
  startsAtIso: string;
  endsAtIso: string;
  days: EventDayView[];
  items: ProgramItemView[];
  compact?: boolean;
}

export function EventLiveBanner({
  startsAtIso,
  endsAtIso,
  days,
  items,
  compact = false,
}: EventLiveBannerProps) {
  const [snapshot, setSnapshot] = useState<LiveProgramSnapshot | null>(null);

  useEffect(() => {
    const update = () => {
      const nowMs = resolveEffectiveNowMs(window.location.search);
      setSnapshot(
        getProgramNowAndNext({
          nowMs,
          startsAtIso,
          endsAtIso,
          days,
          items,
        }),
      );
    };
    update();
    const timer = window.setInterval(update, 30000);
    return () => window.clearInterval(timer);
  }, [days, endsAtIso, items, startsAtIso]);

  if (!snapshot || snapshot.phase === "before") {
    return null;
  }

  if (snapshot.phase === "after") {
    return (
      <section aria-label="Bilan de l'événement" className={compact ? "" : "container-jeb pt-4"}>
        <Card className="flex flex-wrap items-center justify-between gap-4 border-[var(--primary)] bg-[var(--jeb-blue-100)]">
          <div className="space-y-1">
            <Badge variant="blue">1ʳᵉ édition clôturée</Badge>
            <p
              className="text-[length:var(--text-lg)] font-extrabold text-[var(--jeb-ink-900)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Merci d&apos;avoir fait la JEB 2027 à l&apos;ENSBBA Dassa-Zoumè !
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/remerciements" variant="primary" size="md">
              Mur de remerciements
            </ButtonLink>
            <ButtonLink href="/galerie" variant="secondary" size="md">
              Galerie photos
            </ButtonLink>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section aria-label="Programme en direct" className={compact ? "" : "container-jeb pt-4"}>
      <div className="rounded-[var(--radius-lg)] border-2 border-[var(--jeb-green-700)] bg-[var(--jeb-green-100)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--jeb-red-600)] px-3 py-1 text-xs font-extrabold tracking-wider text-[var(--jeb-white)] uppercase">
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              EN DIRECT
            </span>
            <p
              className="text-[length:var(--text-base)] font-extrabold text-[var(--jeb-ink-900)] sm:text-[length:var(--text-lg)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Jour {snapshot.dayNumber} · {snapshot.dayLabel}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/mes-billets" variant="secondary" size="md" className="!min-h-[40px]">
              Mon billet QR
            </ButtonLink>
            {!compact && (
              <ButtonLink href="/programme" variant="primary" size="md" className="!min-h-[40px]">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Tout le programme
              </ButtonLink>
            )}
          </div>
        </div>

        {(snapshot.nowItem || snapshot.nextItem) && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {snapshot.nowItem && (
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)]">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[var(--jeb-green-700)] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {snapshot.hasConfirmedSchedule ? "Maintenant" : "Au programme aujourd'hui"}
                </p>
                <p className="mt-1 text-[length:var(--text-base)] font-bold text-[var(--text)]">
                  {snapshot.nowItem.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {snapshot.nowItem.timeLabel}
                  {snapshot.nowItem.location ? ` · ${snapshot.nowItem.location}` : ""}
                </p>
              </div>
            )}

            {snapshot.nextItem && (
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)]">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[var(--primary)] uppercase">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Ensuite
                </p>
                <p className="mt-1 text-[length:var(--text-base)] font-bold text-[var(--text)]">
                  {snapshot.nextItem.title}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  {snapshot.nextItem.timeLabel}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
