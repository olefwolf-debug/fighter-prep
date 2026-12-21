// Ziele der aktuellen Woche – reiner Code, läuft auf dem Server und im Handy (kein KI-Aufruf).

import { calcPlanBasis, calcPlanBasisNoFight, type PlanBasis } from '@/lib/calc/plan-basis';
import { calcPhases } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import type { FighterProfile } from '@/types/profile';

import { extraSessionsOn, nutritionWeek, type NutritionWeek } from './day-targets';

/** Ziele dieser Woche. Unter 18 immer Gewicht halten („Wachstum hat Vorrang“). null = kein Ernährungsplan möglich. */
export function weekTargets(profile: FighterProfile, todayIso: string, trainingPlan?: DisplayPlan | null): { week: NutritionWeek; basis: PlanBasis } | null {
  const today = new Date(`${todayIso}T12:00:00`);
  let basis = calcPlanBasis(profile, today);
  if (!basis.targets && profile.age < 18) basis = calcPlanBasisNoFight({ ...profile, fightDate: null }, today);
  const extra = trainingPlan ? extraSessionsOn(trainingPlan, calcPhases(profile, todayIso), todayIso) : [];
  const week = nutritionWeek(profile, basis, extra);
  return week ? { week, basis } : null;
}
