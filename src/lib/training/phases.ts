// Rechnet die Trainingsphasen aus – reiner Code, keine KI.
// Mit Kampfdatum: rückwärts vom Kampftag. Ohne Kampfdatum: wiederholbarer 4-Wochen-Zyklus ab heute.
// Erfahrungsstand und Wiedereinstieg senken die Grenzen (feste Regeln im Code).

import {
  COMEBACK,
  EXPERIENCE_LIMITS,
  PHASE_INFO,
  TRAINING,
  type PhaseKey,
  type PhaseLimits,
} from '@/config/training-config';
import type { FighterProfile, Weekday } from '@/types/profile';
import { weighInDaysBefore } from '@/lib/calc/fight-dates';
import { daysText, showDayMonth, t, weeksText } from '@/i18n';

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

/** Hat der Kämpfer ein Kampfdatum (mit Wiegezeit)? */
export const hasFight = (profile: FighterProfile): profile is FighterProfile & { fightDate: string; weighInHoursBeforeFight: number } =>
  profile.fightDate !== null && profile.weighInHoursBeforeFight !== null;

/** Kampftag und Wiegetag (wie in der Berechnung). null ohne Kampfdatum. */
export function fightDays(profile: FighterProfile): FightDays | null {
  if (!hasFight(profile)) return null;
  const weighInIso = msToIso(isoToMs(profile.fightDate) - weighInDaysBefore(profile) * DAY_MS);
  return {
    fightIso: profile.fightDate,
    fightDay: weekdayOf(profile.fightDate),
    weighInIso,
    weighInDay: weekdayOf(weighInIso),
  };
}

/** Hinweise im Wochenplan der letzten Phase: Wiegen und Kampftag. */
export function weekMarkers(phaseKey: string, day: Weekday, fight: FightDays | null | undefined): string[] {
  if (phaseKey !== 'taper' || !fight) return [];
  const markers: string[] = [];
  if (fight.weighInDay === day && fight.weighInIso !== fight.fightIso) markers.push(t('Wiegen ({0})', showDayMonth(fight.weighInIso)));
  if (fight.fightDay === day) markers.push(t('Kampftag ({0})', showDayMonth(fight.fightIso)));
  return markers;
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
  if (days % 7 === 0) return weeksText(days / 7);
  if (days < 14) return daysText(days);
  return t('ca. {0} Wochen', Math.round(days / 7));
}

/** Ab so vielen regulären Einheiten pro Woche gibt es kein Zusatztraining mehr. */
export function noRoomForExtra(profile: FighterProfile): boolean {
  return profile.trainingSessions.length >= TRAINING.maxTotalSessionsPerWeek;
}

// ---------- Erfahrungsstand und Wiedereinstieg ----------

/** Verletzung/Krankheit ohne ärztliche bzw. physiotherapeutische Freigabe → konservativer Plan. */
export function needsConservativePlan(profile: FighterProfile): boolean {
  const c = profile.comeback;
  return !!c && c.reason !== 'sonstiges' && c.clearance !== true;
}

/** So viele Wochen dauert die Phase "einstieg" (0 = kein Wiedereinstieg). */
export function comebackWeeks(profile: FighterProfile): number {
  const c = profile.comeback;
  if (!c) return 0;
  return COMEBACK.pause[c.pause].weeks + (needsConservativePlan(profile) ? COMEBACK.noClearanceExtraWeeks : 0);
}

const roundTo5 = (n: number) => Math.round(n / 5) * 5;

/** Grenzen einer Phase nach Erfahrungsstand, Wiedereinstieg und Platz im Wochenplan. */
export function phaseLimitsFor(key: PhaseKey, profile: FighterProfile): PhaseLimits {
  const base = TRAINING.phaseLimits[key];
  const exp = EXPERIENCE_LIMITS[profile.experience ?? 'fortgeschritten'];
  let sessions = base.maxExtraSessionsPerWeek;
  let intensity = base.maxIntensity;
  let duration = base.maxDurationMin;

  if (key === 'einstieg' && profile.comeback) {
    const p = COMEBACK.pause[profile.comeback.pause];
    sessions = Math.max(1, Math.round(sessions * p.factor));
    intensity = Math.min(intensity, p.maxIntensity);
    duration = Math.max(20, roundTo5(duration * p.factor));
  }

  sessions = Math.max(1, sessions + exp.sessionsDelta);
  intensity = Math.max(3, intensity + exp.intensityDelta);
  duration = Math.max(TRAINING.minDurationMin, roundTo5(duration * exp.durationFactor));

  if (needsConservativePlan(profile)) {
    sessions = Math.max(1, sessions - 1);
    intensity = Math.min(intensity, COMEBACK.noClearanceMaxIntensity);
  }

  const roomForExtra = Math.max(0, TRAINING.maxTotalSessionsPerWeek - weekLoad(profile).regularCount);
  return { maxExtraSessionsPerWeek: Math.min(sessions, roomForExtra), maxIntensity: intensity, maxDurationMin: duration };
}

function makePhase(key: PhaseKey, profile: FighterProfile, startMs: number, endMs: number): TrainingPhase {
  const days = Math.round((endMs - startMs) / DAY_MS) + 1;
  return {
    key,
    name: PHASE_INFO[key].name,
    purpose: PHASE_INFO[key].purpose,
    startIso: msToIso(startMs),
    endIso: msToIso(endMs),
    weeks: Math.ceil(days / 7),
    days,
    limits: phaseLimitsFor(key, profile),
  };
}

/** Ohne Kampfdatum: [Einstieg] + Belastung (3 Wochen) + Entlastung (1 Woche) ab heute. Der Zyklus wiederholt sich. */
export function calcCyclePhases(profile: FighterProfile, todayIso: string): TrainingPhase[] {
  let ms = isoToMs(todayIso);
  const phases: TrainingPhase[] = [];
  const add = (key: PhaseKey, weeks: number) => {
    if (weeks <= 0) return;
    const end = ms + (weeks * 7 - 1) * DAY_MS;
    phases.push(makePhase(key, profile, ms, end));
    ms = end + DAY_MS;
  };
  add('einstieg', comebackWeeks(profile));
  add('belastung', TRAINING.cycleLoadWeeks);
  add('entlastung', 1);
  return phases;
}

/** Wochen je Phase für ein Camp mit `blocks` Wochen (rückwärts vom Kampf). Aufbau = der Rest. */
export function phaseSplit(blocks: number): { taper: number; vortaper: number; peak: number; spezifik: number; aufbau: number } {
  const w = TRAINING.phaseWeeks;
  if (blocks <= TRAINING.shortCampMaxWeeks) {
    // Kurzes Camp: nur die Kampfwoche als Taper, 1 Woche Peak, Rest Spezifik.
    const peak = Math.min(1, Math.max(0, blocks - 1));
    return { taper: Math.min(1, blocks), vortaper: 0, peak, spezifik: Math.max(0, blocks - 1 - peak), aufbau: 0 };
  }
  let peak = w.peak;
  let spezifik = Math.min(w.spezifik, blocks - w.taper - w.vortaper - w.peak);
  let aufbau = blocks - w.taper - w.vortaper - peak - spezifik;
  const min = TRAINING.minBuildPhaseWeeks;
  // Einzelne Spezifik-Woche: eine Peak-Woche wird Spezifik (Peak bleibt mindestens 1 Woche).
  if (spezifik > 0 && spezifik < min) {
    const move = Math.min(min - spezifik, peak - 1);
    peak -= move;
    spezifik += move;
  }
  // Einzelne Aufbau-Woche: wird der Spezifik zugeschlagen.
  if (aufbau > 0 && aufbau < min) {
    spezifik += aufbau;
    aufbau = 0;
  }
  return { taper: w.taper, vortaper: w.vortaper, peak, spezifik, aufbau };
}

/** Phasen von heute bis zum Kampftag (bzw. ein Zyklus ohne Kampfdatum), frühste zuerst. */
export function calcPhases(profile: FighterProfile, todayIso: string): TrainingPhase[] {
  if (!hasFight(profile)) return calcCyclePhases(profile, todayIso);
  const todayMs = isoToMs(todayIso);
  const fightMs = isoToMs(profile.fightDate);
  const days = Math.round((fightMs - todayMs) / DAY_MS) + 1; // inkl. heute und Kampftag
  if (days < 1) return [];

  let blocks = Math.ceil(days / 7);
  // Sehr kurze angefangene Woche ganz vorne (z. B. 1–2 Tage) nicht als eigene Phase planen.
  const firstBlockDays = days - (blocks - 1) * 7;
  if (blocks > 1 && firstBlockDays < MIN_PARTIAL_BLOCK_DAYS) blocks -= 1;

  // Blöcke rückwärts: Block 0 = letzte 7 Tage bis einschließlich Kampftag.
  // Wiedereinstieg: die ersten Wochen werden zur Phase "einstieg" (nie die Taper-Woche).
  const einstiegBlocks = Math.min(comebackWeeks(profile), blocks - 1);
  const { taper, vortaper, peak, spezifik } = phaseSplit(blocks);
  const keyForBlock = (b: number): PhaseKey =>
    b >= blocks - einstiegBlocks
      ? 'einstieg'
      : b < taper
        ? 'taper'
        : b < taper + vortaper
          ? 'vortaper'
          : b < taper + vortaper + peak
            ? 'peak'
            : b < taper + vortaper + peak + spezifik
            ? 'spezifik'
            : 'aufbau';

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
      phases.push({ ...makePhase(key, profile, startMs, endMs), weeks: 1, days: blockDays });
    }
  }
  return phases;
}
