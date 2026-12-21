// Ziele der aktuellen Woche – reiner Code, läuft auf dem Server und im Handy (kein KI-Aufruf).

import { calcPlanBasis, calcPlanBasisNoFight, type PlanBasis } from '@/lib/calc/plan-basis';
import { calcPhases } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import { progressBasis, type WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';

import { fightDates } from '@/lib/calc/fight-dates';

import { extraSessionsOn, nutritionWeek, type NutritionWeek } from './day-targets';
import { fightWeek } from './fight-week';

/**
 * Ab Beginn der Kampfwoche gilt der normale Ernährungsplan nicht mehr, sondern der aus fight-week.ts
 * (Prüfbericht 5.6, F5).
 */
export function inFightWeek(profile: FighterProfile, todayIso: string): boolean {
  const dates = fightDates(profile);
  return dates !== null && todayIso >= dates.fightWeekStart;
}

/**
 * Ziele dieser Woche. Mit Gewichts-Tagebuch (progress) kommen Gewicht, Defizit und Anpassung daraus. Unter 18 immer Gewicht halten („Wachstum hat Vorrang“). null = kein Ernährungsplan möglich.
 */
export function weekTargets(
  profile: FighterProfile,
  todayIso: string,
  trainingPlan?: DisplayPlan | null,
  progress?: WeightProgress | null,
): { week: NutritionWeek; basis: PlanBasis } | null {
  if (inFightWeek(profile, todayIso)) {
    const f = fightWeek(profile, todayIso, trainingPlan, progress);
    return f.kind === 'ok' ? { week: f.week, basis: f.basis } : null;
  }
  const today = new Date(`${todayIso}T12:00:00`);
  let basis = progress && profile.age >= 18 ? progressBasis(profile, progress, todayIso) : calcPlanBasis(profile, today);
  if (!basis.targets && profile.age < 18) basis = calcPlanBasisNoFight({ ...profile, fightDate: null }, today);
  const extra = trainingPlan ? extraSessionsOn(trainingPlan, calcPhases(profile, todayIso), todayIso) : [];
  const week = nutritionWeek(profile, basis, extra);
  return week ? { week, basis } : null;
}
