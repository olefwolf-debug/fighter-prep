// Rechnet die Trainingsphasen rückwärts vom Kampftag aus – reiner Code, keine KI.

import { PHASE_INFO, TRAINING, type PhaseKey, type PhaseLimits } from '@/config/training-config';
import type { FighterProfile, Weekday } from '@/types/profile';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface TrainingPhase {
  key: PhaseKey;
  name: string;
  purpose: string;
  startIso: string;
  endIso: string;
  /** Anzahl (angefangener) Wochen in dieser Phase. */
  weeks: number;
  /** Anzahl Tage in dieser Phase (inkl. erstem und letztem Tag). */
  days: number;
  limits: PhaseLimits;
}

export interface WeekLoad {
  /** Reguläre Einheiten pro Woche. */
  regularCount: number;
  /** Tage ohne reguläres Training. */
  freeDays: Weekday[];
  /** Tage mit einer harten regulären Einheit. */
  hardDays: Weekday[];
  /** Reguläre Einheiten je Tag. */
  sessionsPerDay: Record<Weekday, number>;
}

const ALL_DAYS: Weekday[] = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];

function isoToMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function msToIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Angefangene Wochen mit weniger Tagen werden der nächsten Phase zugeschlagen. */
export const MIN_PARTIAL_BLOCK_DAYS = 3;

// getUTCDay(): 0 = Sonntag
const WEEKDAY_BY_UTC: Weekday[] = ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'];
export const weekdayOf = (iso: string): Weekday => WEEKDAY_BY_UTC[new Date(isoToMs(iso)).getUTCDay()];

export interface FightDays {
  fightIso: string;
  fightDay: Weekday;
  weighInIso: string;
  weighInDay: Weekday;
}

/** Kampftag und Wiegetag (wie in der Berechnung: Stunden vor dem Kampf auf ganze Tage gerundet). */
export function fightDays(profile: FighterProfile): FightDays {
  const weighInIso = msToIso(isoToMs(profile.fightDate) - Math.round(profile.weighInHoursBeforeFight / 24) * DAY_MS);
  return {
    fightIso: profile.fightDate,
    fightDay: weekdayOf(profile.fightDate),
    weighInIso,
    weighInDay: weekdayOf(weighInIso),
  };
}

export function weekLoad(profile: FighterProfile): WeekLoad {
  const sessionsPerDay = Object.fromEntries(ALL_DAYS.map((d) => [d, 0])) as Record<Weekday, number>;
  const hard = new Set<Weekday>();
  for (const s of profile.trainingSessions) {
    sessionsPerDay[s.day] += 1;
    if (s.intensity >= TRAINING.hardSessionIntensity) hard.add(s.day);
  }
  return {
    regularCount: profile.trainingSessions.length,
    freeDays: ALL_DAYS.filter((d) => sessionsPerDay[d] === 0),
    hardDays: ALL_DAYS.filter((d) => hard.has(d)),
    sessionsPerDay,
  };
}

/** Dauer zum Anzeigen: „5 Tage“, „1 Woche“, „3 Wochen“. */
export function phaseDurationLabel(p: Pick<TrainingPhase, 'weeks'> & { days?: number }): string {
  const days = p.days ?? p.weeks * 7; // ältere gespeicherte Pläne kennen "days" noch nicht
  if (days % 7 === 0) return `${days / 7} ${days === 7 ? 'Woche' : 'Wochen'}`;
  if (days < 14) return `${days} ${days === 1 ? 'Tag' : 'Tage'}`;
  return `ca. ${Math.round(days / 7)} Wochen`;
}

/** Ab so vielen regulären Einheiten pro Woche gibt es kein Zusatztraining mehr. */
export function noRoomForExtra(profile: FighterProfile): boolean {
  return profile.trainingSessions.length >= TRAINING.maxTotalSessionsPerWeek;
}

/** Phasen von heute bis zum Kampftag, frühste zuerst. */
export function calcPhases(profile: FighterProfile, todayIso: string): TrainingPhase[] {
  const todayMs = isoToMs(todayIso);
  const fightMs = isoToMs(profile.fightDate);
  const days = Math.round((fightMs - todayMs) / DAY_MS) + 1; // inkl. heute und Kampftag
  if (days < 1) return [];

  const { regularCount } = weekLoad(profile);
  const roomForExtra = Math.max(0, TRAINING.maxTotalSessionsPerWeek - regularCount);

  // Blöcke rückwärts: Block 0 = letzte 7 Tage bis einschließlich Kampftag.
  const { taper, peak, spezifik } = TRAINING.phaseWeeks;
  const keyForBlock = (b: number): PhaseKey =>
    b < taper ? 'taper' : b < taper + peak ? 'peak' : b < taper + peak + spezifik ? 'spezifik' : 'aufbau';

  let blocks = Math.ceil(days / 7);
  // Sehr kurze angefangene Woche ganz vorne (z. B. 1–2 Tage) nicht als eigene Phase planen.
  const firstBlockDays = days - (blocks - 1) * 7;
  if (blocks > 1 && firstBlockDays < MIN_PARTIAL_BLOCK_DAYS) blocks -= 1;

  const phases: TrainingPhase[] = [];
  for (let b = blocks - 1; b >= 0; b--) {
    const endMs = fightMs - b * 7 * DAY_MS;
    const startMs = b === blocks - 1 ? todayMs : endMs - 6 * DAY_MS;
    const blockDays = Math.round((endMs - startMs) / DAY_MS) + 1;
    const key = keyForBlock(b);
    const last = phases[phases.length - 1];
    if (last && last.key === key) {
      last.endIso = msToIso(endMs);
      last.weeks += 1;
      last.days += blockDays;
    } else {
      const base = TRAINING.phaseLimits[key];
      phases.push({
        key,
        name: PHASE_INFO[key].name,
        purpose: PHASE_INFO[key].purpose,
        startIso: msToIso(startMs),
        endIso: msToIso(endMs),
        weeks: 1,
        days: blockDays,
        limits: { ...base, maxExtraSessionsPerWeek: Math.min(base.maxExtraSessionsPerWeek, roomForExtra) },
      });
    }
  }
  return phases;
}
