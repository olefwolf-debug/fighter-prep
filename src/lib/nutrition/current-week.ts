// Ernährungsplan für die aktuelle Woche: Ändern sich die Ziele (z. B. neue Diätwoche, anderes Zusatztraining),
// passt der Code die Mengen an – ohne neuen KI-Aufruf, aber nur in engen Grenzen (NUTRITION_PLAN.scaleRange).

import type { NutritionWeek } from './day-targets';
import type { NutritionPlan } from './plan-schema';
import { dayTotals, scaleDay, type Totals } from './validate-plan';

export interface CurrentWeek {
  plan: NutritionPlan;
  totals: Partial<Record<NutritionPlan['tage'][number]['tag'], Totals>>;
  /** Mengen wurden an die Ziele dieser Woche angepasst. */
  adjusted: boolean;
  /** Ziele haben sich zu stark geändert – Plan neu erstellen. */
  needsNew: boolean;
}

export function currentWeekPlan(plan: NutritionPlan, created: NutritionWeek, now: NutritionWeek): CurrentWeek {
  let adjusted = false;
  let needsNew = now.mealsPerDay !== created.mealsPerDay;
  const totals: CurrentWeek['totals'] = {};
  const tage = plan.tage.map((t) => {
    const before = created.days.find((d) => d.day === t.tag)?.targets.kcal;
    const target = now.days.find((d) => d.day === t.tag)?.targets.kcal;
    let meals = t.mahlzeiten;
    if (before !== undefined && target !== undefined && before !== target) {
      const r = scaleDay(t.mahlzeiten, target);
      if (r.meals === t.mahlzeiten) needsNew = true;
      else {
        meals = r.meals;
        adjusted = true;
      }
    }
    totals[t.tag] = dayTotals(meals);
    return { ...t, mahlzeiten: meals };
  });
  return { plan: { ...plan, tage }, totals, adjusted, needsNew };
}
