"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CalendarPlus,
  FlaskConical,
  Gamepad2,
  Mic,
  Music,
  Sparkles,
  Trophy,
  Utensils,
  Volleyball,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import type { EventDayView, ProgramItemView } from "@/lib/data/public-content";

interface ProgramExplorerProps {
  days: EventDayView[];
  items: ProgramItemView[];
}

const TYPE_META: Record<
  string,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  conference: { label: "Conférence", color: "var(--jeb-blue-700)", icon: Mic },
  presentation: { label: "Filières", color: "var(--jeb-blue-500)", icon: FlaskConical },
  concours: { label: "Concours", color: "var(--jeb-red-600)", icon: Trophy },
  distinction: { label: "Distinction", color: "var(--jeb-amber-400)", icon: Award },
  repas: { label: "Restauration", color: "var(--jeb-green-700)", icon: Utensils },
  jeux: { label: "Jeux", color: "#7B3FE4", icon: Gamepad2 },
  culture: { label: "Culture", color: "var(--jeb-red-600)", icon: Music },
  sport: { label: "Sport", color: "#E07B12", icon: Volleyball },
  autre: { label: "Activité", color: "var(--jeb-ink-600)", icon: Sparkles },
};

export function ProgramExplorer({ days, items }: ProgramExplorerProps) {
  const [selectedType, setSelectedType] = useState<string>("all");

  const availableTypes = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) set.add(item.type);
    return Array.from(set);
  }, [items]);

  const tabItems: TabItem[] = days.map((day) => {
    const dayItems = items.filter(
      (item) => item.daySlug === day.slug && (selectedType === "all" || item.type === selectedType),
    );

    const accentColor =
      day.kind === "pre"
        ? "var(--jeb-amber-400)"
        : day.kind === "science"
          ? "var(--jeb-blue-700)"
          : "var(--jeb-green-700)";

    return {
      id: day.slug,
      label: day.label,
      accentColor,
      content: (
        <div className="space-y-4">
          {dayItems.length === 0 ? (
            <Card>
              <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                Aucune activité ne correspond à ce filtre pour cette journée.
              </p>
            </Card>
          ) : (
            <ol className="relative space-y-4 border-l-2 border-[var(--border)] pl-5">
              {dayItems.map((item) => {
                const meta = TYPE_META[item.type] ?? TYPE_META.autre!;
                const Icon = meta.icon;
                return (
                  <li key={item.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-4 -left-[29px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--bg)]"
                      style={{ backgroundColor: meta.color }}
                    />
                    <Card className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {meta.label}
                        </span>
                        <Badge variant={item.isTimeConfirmed ? "blue" : "neutral"}>
                          {item.timeLabel}
                        </Badge>
                      </div>
                      <h3 className="text-[length:var(--text-lg)] font-bold">{item.title}</h3>
                      <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                        {item.description}
                      </p>
                      {item.location && (
                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                          Lieu : {item.location}
                        </p>
                      )}
                    </Card>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par type d'activité">
          <button
            type="button"
            aria-pressed={selectedType === "all"}
            onClick={() => setSelectedType("all")}
            className={`min-h-[40px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-bold transition ${
              selectedType === "all"
                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
            }`}
          >
            Toutes les activités
          </button>
          {availableTypes.map((type) => {
            const meta = TYPE_META[type] ?? TYPE_META.autre!;
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedType(type)}
                className={`min-h-[40px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>

        <ButtonLink
          href="/api/program/ics"
          variant="secondary"
          size="md"
          download="JEB-2027-Programme.ics"
          className="shrink-0"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Ajouter à mon agenda (.ics)
        </ButtonLink>
      </div>

      <Tabs items={tabItems} defaultTabId="vendredi" ariaLabel="Journées du programme JEB 2027" />
    </div>
  );
}
