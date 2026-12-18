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

  const blocks = Math.ceil(days / 7);
  const phases: TrainingPhase[] = [];
  for (let b = blocks - 1; b >= 0; b--) {
    const endMs = fightMs - b * 7 * DAY_MS;
    const startMs = Math.max(todayMs, endMs - 6 * DAY_MS);
    const key = keyForBlock(b);
    const last = phases[phases.length - 1];
    if (last && last.key === key) {
      last.endIso = msToIso(endMs);
      last.weeks += 1;
    } else {
      const base = TRAINING.phaseLimits[key];
      phases.push({
        key,
        name: PHASE_INFO[key].name,
        purpose: PHASE_INFO[key].purpose,
        startIso: msToIso(startMs),
        endIso: msToIso(endMs),
        weeks: 1,
        limits: { ...base, maxExtraSessionsPerWeek: Math.min(base.maxExtraSessionsPerWeek, roomForExtra) },
      });
    }
  }
  return phases;
}
