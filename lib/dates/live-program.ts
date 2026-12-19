import type { EventDayView, ProgramItemView } from "@/lib/data/public-content";
import { getCountdownState, type EventPhase } from "@/lib/dates/countdown";

export interface LiveProgramSnapshot {
  phase: EventPhase;
  dayNumber: 1 | 2 | null;
  daySlug: "vendredi" | "samedi" | null;
  dayLabel: string | null;
  nowItem: ProgramItemView | null;
  nextItem: ProgramItemView | null;
  hasConfirmedSchedule: boolean;
}

/**
 * Lit un éventuel paramètre `?previewDate=...` (uniquement pour prévisualisation/tests)
 * ou retourne `Date.now()`.
 */
export function resolveEffectiveNowMs(searchString?: string, fallbackNowMs = Date.now()): number {
  if (!searchString) return fallbackNowMs;
  try {
    const params = new URLSearchParams(searchString);
    const preview = params.get("previewDate");
    if (!preview) return fallbackNowMs;
    const parsed = Date.parse(preview);
    return Number.isFinite(parsed) ? parsed : fallbackNowMs;
  } catch {
    return fallbackNowMs;
  }
}

/**
 * Retourne le numéro de journée (1 = Ven. 5 fév., 2 = Sam. 6 fév.) en UTC+1.
 */
export function getEventDayNumber(nowMs: number): 1 | 2 | null {
  const day1Start = Date.parse("2027-02-05T00:00:00+01:00");
  const day2Start = Date.parse("2027-02-06T00:00:00+01:00");
  const afterEnd = Date.parse("2027-02-07T00:00:00+01:00");
  if (nowMs >= day1Start && nowMs < day2Start) return 1;
  if (nowMs >= day2Start && nowMs < afterEnd) return 2;
  return null;
}

/**
 * Extrait les minutes depuis minuit (ex: "09h30" / "09:30" -> 570) si l'horaire est confirmé.
 */
export function parseTimeStartMinutes(timeLabel: string): number | null {
  const m = timeLabel.match(/(\d{1,2})\s*[h:]\s*(\d{2})/i);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function getBeninMinutesOfDay(nowMs: number): number {
  // Africa/Porto-Novo est toujours UTC+1 sans changement d'heure
  const utcPlus1 = new Date(nowMs + 3600 * 1000);
  return utcPlus1.getUTCHours() * 60 + utcPlus1.getUTCMinutes();
}

/**
 * Calcule l'activité « En cours / Maintenant » et « Ensuite » sans inventer d'horaire.
 */
export function getProgramNowAndNext(params: {
  nowMs: number;
  startsAtIso: string;
  endsAtIso: string;
  days: EventDayView[];
  items: ProgramItemView[];
}): LiveProgramSnapshot {
  const startsAtMs = Date.parse(params.startsAtIso);
  const endsAtMs = Date.parse(params.endsAtIso);
  const state = getCountdownState(params.nowMs, startsAtMs, endsAtMs);
  const dayNumber = getEventDayNumber(params.nowMs);

  if (state.phase !== "during" || !dayNumber) {
    return {
      phase: state.phase,
      dayNumber: null,
      daySlug: null,
      dayLabel: null,
      nowItem: null,
      nextItem: null,
      hasConfirmedSchedule: false,
    };
  }

  const daySlug = dayNumber === 1 ? "vendredi" : "samedi";
  const dayObj = params.days.find((d) => d.slug === daySlug);
  const dayItems = params.items.filter((item) => item.daySlug === daySlug);

  if (dayItems.length === 0) {
    return {
      phase: "during",
      dayNumber,
      daySlug,
      dayLabel: dayObj?.label ?? `Jour ${dayNumber}`,
      nowItem: null,
      nextItem: null,
      hasConfirmedSchedule: false,
    };
  }

  const timedItems = dayItems
    .map((item) => ({
      item,
      startMin: item.isTimeConfirmed ? parseTimeStartMinutes(item.timeLabel) : null,
    }))
    .filter((x): x is { item: ProgramItemView; startMin: number } => x.startMin !== null)
    .sort((a, b) => a.startMin - b.startMin);

  if (timedItems.length > 0) {
    const nowMin = getBeninMinutesOfDay(params.nowMs);
    let currentIdx = -1;
    for (let i = 0; i < timedItems.length; i++) {
      if (timedItems[i]!.startMin <= nowMin) {
        currentIdx = i;
      }
    }

    if (currentIdx === -1) {
      return {
        phase: "during",
        dayNumber,
        daySlug,
        dayLabel: dayObj?.label ?? `Jour ${dayNumber}`,
        nowItem: null,
        nextItem: timedItems[0]!.item,
        hasConfirmedSchedule: true,
      };
    }

    return {
      phase: "during",
      dayNumber,
      daySlug,
      dayLabel: dayObj?.label ?? `Jour ${dayNumber}`,
      nowItem: timedItems[currentIdx]!.item,
      nextItem: timedItems[currentIdx + 1]?.item ?? null,
      hasConfirmedSchedule: true,
    };
  }

  // Aucun horaire confirmé : on affiche les deux premiers temps forts du jour sans inventer d'heure
  return {
    phase: "during",
    dayNumber,
    daySlug,
    dayLabel: dayObj?.label ?? `Jour ${dayNumber}`,
    nowItem: dayItems[0] ?? null,
    nextItem: dayItems[1] ?? null,
    hasConfirmedSchedule: false,
  };
}
