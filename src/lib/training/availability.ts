// Freie Zeitfenster für Zusatztraining und Uhrzeiten der Zusatzeinheiten.
// Der Code prüft: Einheit liegt komplett in einem freien Fenster, genug Abstand zu anderen Einheiten am selben Tag.

import { TRAINING } from '@/config/training-config';
import { WEEKDAYS, type FighterProfile, type TimeWindow, type Weekday } from '@/types/profile';
import { t } from '@/i18n';

/** "HH:MM" → Minuten seit Mitternacht. */
export const toMin = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
/** Minuten seit Mitternacht → "HH:MM". */
export const toHHMM = (min: number): string => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export const isHHMM = (s: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

interface Busy {
  start: number;
  end: number;
  intensity: number;
}

/** Nötiger Abstand zwischen zwei Einheiten: kurz nur, wenn beide leicht sind. */
export function gapBetween(a: number, b: number): number {
  return a <= TRAINING.lightMaxIntensity && b <= TRAINING.lightMaxIntensity ? TRAINING.minGapLightMin : TRAINING.minGapSameDayMin;
}

/** Freie Fenster eines Tages: Angabe des Kämpfers, sonst der allgemeine Rahmen. Leer = keine Zeit. */
export function windowsFor(profile: FighterProfile, day: Weekday): TimeWindow[] {
  if (!profile.availability) return [{ start: TRAINING.earliestStart, end: TRAINING.latestEnd }];
  return profile.availability[day] ?? [];
}

const regularBusy = (profile: FighterProfile, day: Weekday): Busy[] =>
  profile.trainingSessions
    .filter((s) => s.day === day)
    .map((s) => ({ start: toMin(s.startTime), end: toMin(s.startTime) + s.durationMin, intensity: s.intensity }));

export interface TimedSession {
  day: Weekday;
  startTime: string;
  durationMin: number;
  intensity: number;
  title: string;
}

/**
 * Prüft die Uhrzeiten aller Zusatzeinheiten einer Phase.
 * Gibt deutsche Fehlersätze zurück (leer = in Ordnung).
 */
export function checkSessionTimes(sessions: TimedSession[], profile: FighterProfile, label: string): string[] {
  const errors: string[] = [];
  for (const day of WEEKDAYS.map((d) => d.value)) {
    const extras = sessions.filter((s) => s.day === day);
    if (extras.length === 0) continue;
    const windows = windowsFor(profile, day);
    const busy: (Busy & { name: string })[] = regularBusy(profile, day).map((b) => ({ ...b, name: 'Vereinstraining' }));
    for (const s of extras) {
      const where = `${label}, "${s.title}" (${day})`;
      if (!isHHMM(s.startTime)) {
        errors.push(`${where}: Uhrzeit fehlt oder ist ungültig – bitte als HH:MM angeben.`);
        continue;
      }
      const start = toMin(s.startTime);
      const end = start + s.durationMin;
      if (windows.length === 0) {
        errors.push(`${where}: An diesem Tag hat der Kämpfer keine Zeit für Zusatztraining.`);
      } else if (!windows.some((w) => start >= toMin(w.start) && end <= toMin(w.end))) {
        const list = windows.map((w) => `${w.start}–${w.end}`).join(', ');
        errors.push(
          profile.availability
            ? `${where}: ${s.startTime} Uhr + ${s.durationMin} Min. liegt nicht komplett im freien Zeitfenster (${list}).`
            : `${where}: Zusatzeinheiten nur zwischen ${TRAINING.earliestStart} und ${TRAINING.latestEnd} Uhr.`,
        );
      }
      for (const b of busy) {
        const gap = gapBetween(s.intensity, b.intensity);
        if (start < b.end + gap && b.start < end + gap) {
          errors.push(
            `${where}: Zu nah an „${b.name}“ (${toHHMM(b.start)}–${toHHMM(b.end)}) – am selben Tag mindestens ${gap / 60} Stunde${gap === 60 ? '' : 'n'} Abstand zwischen zwei Einheiten.`,
          );
        }
      }
      busy.push({ start, end, intensity: s.intensity, name: s.title });
    }
  }
  return errors;
}

/** Freie Abschnitte eines Tages, in die eine Zusatzeinheit (mit Abstand zum Vereinstraining) passt. */
export function freeSlots(profile: FighterProfile, day: Weekday, light = false): TimeWindow[] {
  const busy = regularBusy(profile, day);
  const out: TimeWindow[] = [];
  for (const w of windowsFor(profile, day)) {
    let pieces = [{ start: toMin(w.start), end: toMin(w.end) }];
    for (const b of busy) {
      const gap = light ? gapBetween(TRAINING.lightMaxIntensity, b.intensity) : TRAINING.minGapSameDayMin;
      const from = b.start - gap;
      const to = b.end + gap;
      pieces = pieces.flatMap((p) =>
        to <= p.start || from >= p.end ? [p] : [{ start: p.start, end: Math.min(p.end, from) }, { start: Math.max(p.start, to), end: p.end }],
      );
    }
    for (const p of pieces) if (p.end - p.start >= TRAINING.minWindowMin) out.push({ start: toHHMM(p.start), end: toHHMM(p.end) });
  }
  return out;
}

/** An wie vielen Tagen passt überhaupt eine Zusatzeinheit (mindestens eine leichte)? */
export function daysWithTime(profile: FighterProfile): Weekday[] {
  return WEEKDAYS.map((d) => d.value).filter((d) => freeSlots(profile, d, true).length > 0);
}

/** Ehrlicher Hinweis, wenn die Zeitfenster weniger Zusatzeinheiten zulassen als empfohlen. Null = kein Hinweis. */
export function availabilityHint(profile: FighterProfile, recommendedMax: number): string | null {
  if (!profile.availability) return null;
  const days = daysWithTime(profile).length;
  if (days === 0) {
    return t('In deinen Zeitfenstern ist kein Platz für Zusatztraining (mit genug Abstand zum Vereinstraining). Der Plan enthält dann keine Zusatzeinheiten.');
  }
  if (days < recommendedMax) {
    return days === 1
      ? t('Mit deinen Zeiten passt höchstens 1 Zusatzeinheit pro Woche (empfohlen wären bis zu {0}).', recommendedMax)
      : t('Mit deinen Zeiten passen höchstens {0} Zusatzeinheiten pro Woche (empfohlen wären bis zu {1}).', days, recommendedMax);
  }
  return null;
}

/** Zeilen für die Anweisung an die KI. */
export function availabilityLines(profile: FighterProfile): string {
  const g = TRAINING.minGapSameDayMin / 60;
  const gl = TRAINING.minGapLightMin / 60;
  const rule = `Jede Zusatzeinheit bekommt eine Startzeit (startTime, HH:MM). Sie muss komplett in ein freies Fenster passen. Am selben Tag zwischen zwei Einheiten (auch Vereinstraining) mindestens ${g} Stunden Abstand – nur wenn beide leicht sind (Intensität höchstens ${TRAINING.lightMaxIntensity}), reicht ${gl} Stunde.`;
  if (!profile.availability) {
    return `Freie Zeit für Zusatztraining: keine Angabe – wähle passende Uhrzeiten zwischen ${TRAINING.earliestStart} und ${TRAINING.latestEnd} Uhr.\n${rule}`;
  }
  const lines = WEEKDAYS.map((d) => {
    const slots = freeSlots(profile, d.value, true);
    const own = profile.availability![d.value] ?? [];
    if (own.length === 0) return `- ${d.value}: keine Zeit`;
    return `- ${d.value}: ${own.map((w) => `${w.start}–${w.end}`).join(', ')}${slots.length === 0 ? ' (wegen Vereinstraining kein Platz)' : ''}`;
  });
  return `Freie Zeitfenster für Zusatztraining (nur dann, sonst keine Zusatzeinheit):\n${lines.join('\n')}\n${rule}`;
}
