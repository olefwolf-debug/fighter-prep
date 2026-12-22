// Planbasis mit Gewichts-Tagebuch: Das Defizit kommt aus dem Plan, der beim Start des Tagebuchs berechnet
// wurde (Woche für Woche) – nicht mehr aus „ganze Abnahme geteilt durch die restlichen Tage“.
// Läuft im Handy und auf dem Server.

import { DIARY } from '@/config/diary-config';
import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { calcMacros } from '@/lib/calc/macros';
import { calcPlanBasis, type PlanBasis } from '@/lib/calc/plan-basis';
import { nutritionWeek } from '@/lib/nutrition/day-targets';
import type { FighterProfile } from '@/types/profile';

/** Das, was Berechnung und Server aus dem Tagebuch brauchen. */
export interface WeightProgress {
  /** Start des Plans (ISO) und Gewicht an diesem Tag. */
  startIso: string;
  startKg: number;
  /** Schnitt der letzten 7 bzw. 14 Tage; null = zu wenige Einträge (dann zählt die geplante Kurve). */
  avgKg: number | null;
  /** Anpassung durch den Code in kcal/Tag: negativ = weniger essen, positiv = mehr essen. */
  adjustKcal: number;
  /** Gewicht zu Beginn der Kampfwoche (Datum des Eintrags); fehlt, solange nichts eingetragen ist. */
  fightWeek?: { iso: string; kg: number } | null;
  /** Letzter Eintrag im Tagebuch (nur in der Kampfwoche): Kontrolle, ob der Cut noch sicher aufgeht. */
  latest?: { iso: string; kg: number } | null;
  /** Gesundheitsfragen vor dem Cut: true = nichts trifft zu, false = etwas trifft zu, null/fehlt = offen. */
  cutHealthOk?: boolean | null;
  /** Cut beim Schwitzen abgebrochen („Mir geht es nicht gut“): gilt bis zum Kampf, nur im Handy. */
  cutStopped?: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const noon = (iso: string) => new Date(`${iso}T12:00:00`);

/** Tage von a bis b (negativ, wenn b vor a liegt). */
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY_MS);
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY_MS).toISOString().slice(0, 10);

export const clampAdjust = (kcal: number) => Math.max(-DIARY.maxLowerTotalKcal, Math.min(DIARY.maxRaiseTotalKcal, Math.round(kcal)));

export const startBasis = (profile: FighterProfile, p: Pick<WeightProgress, 'startIso' | 'startKg'>) =>
  calcPlanBasis({ ...profile, currentWeightKg: p.startKg }, noon(p.startIso));

export interface PlannedCurve {
  /** Geplantes Gewicht am Tag n nach dem Start (nur Ernährung, ohne akuten Cut). */
  at: (day: number) => number;
  /** Gewicht am Ende der Diät laut Plan. */
  dietEndKg: number;
  /** Was mit den Untergrenzen für die Zufuhr realistisch erreicht wird. */
  realisticEndKg: number;
}

/**
 * Gewichtskurve der Diät. Tage, an denen eine Untergrenze die Zufuhr anhebt, bremsen das Abnehmen –
 * das ist hier eingerechnet (Prüfbericht 5.6, F10).
 */
export function plannedCurve(profile: FighterProfile, basis: PlanBasis): PlannedCurve {
  const rows = basis.dietWeeksPlan;
  const start = basis.weight.currentKg;
  const deficit = basis.targets?.dailyDeficitKcal ?? 0;
  const week = deficit > 0 ? nutritionWeek(profile, basis) : null;
  const real = week ? week.days.reduce((s, d) => s + basis.energy.restDayTdee + d.exerciseKcal - d.targets.kcal, 0) : 0;
  const factor = week ? Math.max(0, Math.min(1, real / (7 * deficit))) : 1;
  const at = (day: number) => {
    let kg = start;
    rows.forEach((r, i) => {
      kg -= r.lossKg * factor * Math.max(0, Math.min(1, (day - i * 7) / 7));
    });
    return kg;
  };
  return { at, dietEndKg: start - rows.reduce((s, r) => s + r.lossKg, 0), realisticEndKg: at(rows.length * 7) };
}

/** Planbasis für heute mit den Werten aus dem Tagebuch. */
export function progressBasis(profile: FighterProfile, p: WeightProgress, todayIso: string): PlanBasis {
  const start = startBasis(profile, p);
  const day = Math.max(0, daysBetween(p.startIso, todayIso));
  const week = Math.floor(day / 7);
  const curve = plannedCurve(profile, start);
  const weightKg = Math.round((p.avgKg ?? curve.at(day)) * 10) / 10;

  // Ist das Ziel von hier aus noch sicher erreichbar? Beurteilt ab Beginn der laufenden Planwoche und mit
  // etwas Spielraum, damit normale Wasserschwankungen kein falsches „nicht erreichbar“ auslösen.
  let now = calcPlanBasis({ ...profile, currentWeightKg: weightKg }, noon(todayIso));
  if (!now.targets && start.targets) {
    const lenient = Math.round(weightKg * (1 - DIARY.toleranceShare) * 10) / 10;
    const checked = calcPlanBasis({ ...profile, currentWeightKg: lenient }, noon(addDays(p.startIso, week * 7)));
    if (checked.targets) {
      now = {
        ...checked,
        energy: now.energy,
        daysToWeighIn: now.daysToWeighIn,
        dates: { ...checked.dates, today: todayIso },
        weight: { ...checked.weight, currentKg: weightKg },
      };
    }
  }
  if (!start.targets) return now;

  const rows = start.dietWeeksPlan;
  const reached = weightKg <= curve.dietEndKg + 0.05;
  // Nach der letzten Planwoche, aber noch nicht am Ziel: mit dem letzten Tempo weiter.
  const row = rows.length > 0 && !reached ? rows[Math.min(week, rows.length - 1)] : undefined;
  let deficit = row ? row.deficitKcal : 0;
  const adjust = clampAdjust(p.adjustKcal);
  // Weniger essen nur, solange überhaupt abgenommen werden soll.
  if (adjust > 0 || deficit > 0) deficit -= adjust;
  // Nie mehr Defizit, als die höchste erlaubte Abnahme pro Woche ergibt.
  const maxDeficit = ((now.limit.chronic.maxWeeklyPercent / 100) * weightKg * WL.kcalPerKg) / 7;
  deficit = Math.round(Math.min(deficit, maxDeficit));

  const ffm = Math.max(start.limit.floorFatFreeMassKg, now.limit.floorFatFreeMassKg);
  const kcalFloor = Math.round(Math.max(now.energy.bmr, 500 + 22 * ffm, WL.minEnergyAvailabilityKcalPerKgFfm * ffm));
  const macros = (tdee: number) => calcMacros(Math.max(kcalFloor, tdee - deficit), weightKg, deficit > 0);

  return {
    ...now,
    limit: { ...now.limit, floorFatFreeMassKg: ffm },
    weight: { ...now.weight, currentKg: weightKg },
    targets: { trainingDay: macros(now.energy.trainingDayTdee), restDay: macros(now.energy.restDayTdee), dailyDeficitKcal: deficit, kcalFloor },
    fromDiary: true,
  };
}
