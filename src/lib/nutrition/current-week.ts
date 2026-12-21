// Ernährungsplan für die aktuelle Woche: Ändern sich die Ziele (z. B. neue Diätwoche, anderes Zusatztraining),
// passt der Code die Mengen an – ohne neuen KI-Aufruf, aber nur in engen Grenzen (NUTRITION_PLAN.scaleRange).

import type { NutritionWeek } from './day-targets';
import type { NutritionPlan } from './plan-schema';
import { dayTotals, scaleDay, scaledDayErrors, type Totals } from './validate-plan';

export interface CurrentWeek {
  plan: NutritionPlan;
  totals: Partial<Record<NutritionPlan['tage'][number]['tag'], Totals>>;
  /** Mengen wurden an die Ziele dieser Woche angepasst. */
  adjusted: boolean;
  /** Ziele haben sich zu stark geändert – Plan neu erstellen. */
  needsNew: boolean;
  /** Der Plan ist für eine andere Art Woche (normal statt Kampfwoche oder umgekehrt) – nicht mehr zeigen. */
  wrongWeek: boolean;
}

/**
 * @param weightKg Wenn angegeben, prüft der Code angeglichene Tage erneut (Eiweiß pro Mahlzeit, Makros,
 *   Höchstmengen). Verstößt ein Tag dagegen, muss der Plan neu erstellt werden (Prüfbericht 5.6, F6).
 */
export function currentWeekPlan(plan: NutritionPlan, created: NutritionWeek, now: NutritionWeek, weightKg?: number): CurrentWeek {
  let adjusted = false;
  const wrongWeek = now.fightWeek?.weighIn !== created.fightWeek?.weighIn || (now.fightWeek?.cut ?? false) !== (created.fightWeek?.cut ?? false);
  let needsNew = wrongWeek || now.mealsPerDay !== created.mealsPerDay || now.days.some((d) => !plan.tage.some((t) => t.tag === d.day));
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
    // Nach dem Angleichen (und in der Kampfwoche immer) die Regeln erneut prüfen.
    const day = now.days.find((d) => d.day === t.tag);
    if (day && weightKg !== undefined && (meals !== t.mahlzeiten || day.fight) && scaledDayErrors(meals, day.targets, weightKg, t.tag, day.fight).length > 0) needsNew = true;
    totals[t.tag] = dayTotals(meals);
    return { ...t, mahlzeiten: meals };
  });
  return { plan: { ...plan, tage }, totals, adjusted, needsNew, wrongWeek };
}
