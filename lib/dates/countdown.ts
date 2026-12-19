export type EventPhase = "before" | "during" | "after";

export interface CountdownState {
  phase: EventPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Calcule l'état de l'événement et le temps restant jusqu'au début.
 */
export function getCountdownState(
  nowMs: number,
  startsAtMs: number,
  endsAtMs: number,
): CountdownState {
  if (nowMs >= endsAtMs) {
    return { phase: "after", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (nowMs >= startsAtMs) {
    return { phase: "during", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffSeconds = Math.max(0, Math.floor((startsAtMs - nowMs) / 1000));
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  return { phase: "before", days, hours, minutes, seconds };
}

export function padTwoDigits(value: number): string {
  return value.toString().padStart(2, "0");
}
