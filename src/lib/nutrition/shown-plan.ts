// Welcher Ernährungsplan gerade gilt – gemeinsam für „Essen“ und „Heute“, damit beide dasselbe zeigen.

import { currentWeekPlan } from '@/lib/nutrition/current-week';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { isNutritionOutdated } from '@/lib/plan-store';
import type { StoredNutritionPlan, StoredTrainingPlan } from '@/lib/storage';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';

export function shownNutrition(
  profile: FighterProfile,
  todayIso: string,
  stored: StoredNutritionPlan | null,
  training: StoredTrainingPlan | null,
  progress: WeightProgress | null,
) {
  const targets = weekTargets(profile, todayIso, training?.plan ?? null, progress);
  const outdated = isNutritionOutdated(stored, profile);
  const current = stored && targets && !outdated ? currentWeekPlan(stored.plan, stored.week, targets.week, targets.basis.weight.currentKg) : null;
  // Ohne gültige Ziele (z. B. Kampfwoche, Ziel nicht sicher erreichbar) den alten Plan nicht mehr zeigen.
  const wrongWeek = targets !== null && stored !== null && stored.week.fightWeek?.weighIn !== targets.week.fightWeek?.weighIn;
  const shown = targets && !wrongWeek && !current?.wrongWeek ? (current?.plan ?? stored?.plan ?? null) : null;
  const needsNew = outdated || wrongWeek || current?.needsNew === true;
  return { targets, outdated, current, wrongWeek, shown, week: targets?.week ?? null, needsNew };
}
